import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import en from '../i18n/en.json';
import sw from '../i18n/sw.json';

type Language = 'en' | 'sw';
type Dictionary = Record<string, string>;

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly dictionaries: Record<Language, Dictionary> = { en, sw };
  private readonly originalText = new WeakMap<Text, string>();
  private readonly appliedText = new WeakMap<Text, string>();
  private readonly originalAttributes = new WeakMap<Element, Map<string, string>>();
  private readonly appliedAttributes = new WeakMap<Element, Map<string, string>>();
  readonly language = signal<Language>(this.readLanguage());

  constructor() {
    this.document.documentElement.lang = this.language();
    this.translateTree();
    const Observer = this.document.defaultView?.MutationObserver;
    if (Observer && this.document.body) {
      new Observer((records) => {
        for (const record of records) {
          if (record.type === 'characterData' && record.target instanceof Text) this.translateText(record.target);
          if (record.type === 'attributes' && record.target.nodeType === 1) this.translateAttributes(record.target as Element);
          for (const node of Array.from(record.addedNodes)) this.translateNode(node);
        }
      }).observe(this.document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
    }
  }

  toggle(): void {
    this.setLanguage(this.language() === 'en' ? 'sw' : 'en');
  }

  setLanguage(language: Language): void {
    if (language === this.language()) return;
    this.language.set(language);
    try { localStorage.setItem('lifeledger-language', language); } catch { /* storage may be disabled */ }
    this.document.documentElement.lang = language;
    this.translateTree();
  }

  private readLanguage(): Language {
    try { return localStorage.getItem('lifeledger-language') === 'sw' ? 'sw' : 'en'; }
    catch { return 'en'; }
  }

  private translateTree(): void {
    if (!this.document.body) return;
    this.translateNode(this.document.body);
  }

  private translateNode(node: Node): void {
    if (node.nodeType === 3) {
      this.translateText(node as Text);
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    if (['SCRIPT', 'STYLE', 'SVG', 'NOSCRIPT'].includes(element.tagName)) return;
    this.translateAttributes(element);
    for (const child of Array.from(element.childNodes)) this.translateNode(child);
  }

  private translateText(node: Text): void {
    const current = node.data;
    const applied = this.appliedText.get(node);
    if (current !== applied) this.originalText.set(node, current);
    const original = this.originalText.get(node) ?? current;
    const leading = original.match(/^\s*/)?.[0] ?? '';
    const trailing = original.match(/\s*$/)?.[0] ?? '';
    const key = original.trim();
    const translated = this.dictionaries[this.language()][key] ?? key;
    const value = `${leading}${translated}${trailing}`;
    if (node.data !== value) node.data = value;
    this.appliedText.set(node, value);
  }

  private translateAttributes(element: Element): void {
    const names = ['aria-label', 'title', 'placeholder'];
    let originals = this.originalAttributes.get(element);
    let applied = this.appliedAttributes.get(element);
    if (!originals) { originals = new Map(); this.originalAttributes.set(element, originals); }
    if (!applied) { applied = new Map(); this.appliedAttributes.set(element, applied); }
    for (const name of names) {
      const current = element.getAttribute(name);
      if (current === null) continue;
      if (current !== applied.get(name)) originals.set(name, current);
      const source = originals.get(name) ?? current;
      const translated = this.dictionaries[this.language()][source] ?? source;
      if (current !== translated) element.setAttribute(name, translated);
      applied.set(name, translated);
    }
  }
}
