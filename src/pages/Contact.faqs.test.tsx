import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { getTranslationStringAtPath, translations, type Language } from '@/lib/i18n';
import { LanguageProvider } from '@/contexts/LanguageContext';

vi.mock('@/components/layout/Layout', () => ({
  Layout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/integrations/firebase/firestore', () => ({
  getDocument: vi.fn(async () => null),
  getCollection: vi.fn(async () => []),
  addDocument: vi.fn(),
  serverTimestamp: vi.fn(),
}));

import Contact from './Contact';

describe('Contacto · Perguntas Frequentes', () => {
  it('mostra o texto das perguntas e respostas, não as chaves de tradução', async () => {
    render(
      <LanguageProvider>
        <Contact />
      </LanguageProvider>
    );

    for (const faq of translations.pt.contact.faqs) {
      expect(await screen.findByText(faq.q)).toBeInTheDocument();
      expect(screen.getByText(faq.a)).toBeInTheDocument();
    }
    expect(screen.queryByText(/contact\.faqs\./)).not.toBeInTheDocument();
  });

  it('resolve cada FAQ por índice nos quatro idiomas', () => {
    for (const lang of ['pt', 'en', 'es', 'fr'] as Language[]) {
      translations[lang].contact.faqs.forEach((faq, i) => {
        expect(getTranslationStringAtPath(lang, `contact.faqs.${i}.q`)).toBe(faq.q);
        expect(getTranslationStringAtPath(lang, `contact.faqs.${i}.a`)).toBe(faq.a);
      });
    }
  });

  it('um índice inexistente ou inválido numa lista continua a ser chave em falta', () => {
    expect(getTranslationStringAtPath('pt', 'contact.faqs.99.q')).toBeUndefined();
    expect(getTranslationStringAtPath('pt', 'contact.faqs.length')).toBeUndefined();
    expect(getTranslationStringAtPath('pt', 'contact.faqs')).toBeUndefined();
  });
});
