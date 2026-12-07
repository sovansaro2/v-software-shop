import { useState, type FormEvent } from 'react';
import { ChevronDown, Mail, MessageSquare } from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayInput, ClayTextarea } from '../components/ui/ClayInput';
import { PRODUCTS } from '../data/products';
import { useLanguageStore } from '../store/languageStore';
import { getTranslations } from '../i18n/translations';

export default function SupportPage() {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [productId, setProductId] = useState(PRODUCTS[0]?.id ?? '');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedNotice(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[color:var(--tx)] sm:text-3xl">
          {t.support.title}
        </h1>
        <p className="mt-1 text-sm text-[color:var(--mut)]">{t.support.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* FAQ Accordion */}
        <div className="space-y-3.5 lg:col-span-6">
          <h2 className="text-base font-bold text-[color:var(--tx)]">
            {t.support.faqTitle}
          </h2>

          {t.support.faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <ClayCard key={item.q} compact className="overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[color:var(--tx)] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[color:var(--mut)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[color:var(--tx)]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[color:var(--line)] px-5 py-4 text-sm leading-relaxed text-[color:var(--mut)]">
                    {item.a}
                  </div>
                )}
              </ClayCard>
            );
          })}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-6">
          <ClayCard className="p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-[color:var(--line)] bg-white/75 text-[color:var(--bronze)] dark:bg-white/[0.07]">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[color:var(--tx)]">
                  {t.support.sendTitle}
                </h2>
                <p className="text-xs text-[color:var(--mut)]">
                  {t.support.sendSubtitle}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ClayInput
                  label={t.support.nameLabel}
                  placeholder={t.support.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <ClayInput
                  label={t.support.emailLabel}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="support-product"
                  className="text-xs font-semibold text-[color:var(--tx)]"
                >
                  {t.support.appLabel}
                </label>
                <select
                  id="support-product"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="glass-input min-h-[44px] w-full px-3.5 py-2 text-sm text-[color:var(--tx)] focus:outline-none"
                >
                  {PRODUCTS.map((p) => (
                    <option
                      key={p.id}
                      value={p.id}
                      className="bg-[#FAF6EE] text-[#1E222D] dark:bg-[#121526] dark:text-[#F5F3EE]"
                    >
                      {p.name}
                    </option>
                  ))}
                  <option
                    value="general"
                    className="bg-[#FAF6EE] text-[#1E222D] dark:bg-[#121526] dark:text-[#F5F3EE]"
                  >
                    {t.support.generalOption}
                  </option>
                </select>
              </div>

              <ClayTextarea
                label={t.support.messageLabel}
                rows={4}
                placeholder={t.support.messagePlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              <ClayButton type="submit" fullWidth>
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{t.support.submitBtn}</span>
              </ClayButton>

              {submittedNotice && (
                <div
                  role="status"
                  className="glass-well p-4 text-xs leading-relaxed text-[color:var(--mut)]"
                >
                  <p className="font-bold text-[color:var(--tx)]">
                    {t.support.previewTitle}
                  </p>
                  <p className="mt-1">{t.support.previewBody}</p>
                </div>
              )}
            </form>
          </ClayCard>
        </div>
      </div>
    </div>
  );
}
