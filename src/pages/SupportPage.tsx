import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  LogIn,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayInput, ClayTextarea } from '../components/ui/ClayInput';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import {
  createSupportTicket,
  fetchMySupportTickets,
  type SupportTicketDocument,
} from '../services/ticketService';
import { useLanguageStore } from '../store/languageStore';
import { useToastStore } from '../store/toastStore';
import { getTranslations } from '../i18n/translations';

export default function SupportPage() {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const isKm = lang === 'km';
  const showToast = useToastStore((state) => state.showToast);

  const { user, profile, privateContact } = useAuth();
  const { allAvailableProducts } = useCatalog();

  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [productId, setProductId] = useState<string>(
    allAvailableProducts[0]?.id ?? 'general'
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
  const [myTickets, setMyTickets] = useState<SupportTicketDocument[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Sync user defaults once signed in without overwriting user edits
  useEffect(() => {
    if (!user) return;
    const defaultName = profile?.displayName || user.displayName || '';
    const defaultEmail = privateContact?.email || user.email || '';
    setName((prev) => (prev.trim() ? prev : defaultName));
    setEmail((prev) => (prev.trim() ? prev : defaultEmail));
  }, [user, profile?.displayName, privateContact?.email]);

  // Keep product selection valid when catalog loads
  useEffect(() => {
    if (
      productId !== 'general' &&
      allAvailableProducts.length > 0 &&
      !allAvailableProducts.some((p) => p.id === productId)
    ) {
      setProductId(allAvailableProducts[0].id);
    }
  }, [allAvailableProducts, productId]);

  // Load caller's recent tickets from Firestore
  useEffect(() => {
    if (!user) {
      setMyTickets([]);
      return;
    }
    let active = true;
    setLoadingTickets(true);
    fetchMySupportTickets(user.uid)
      .then((list) => {
        if (active) setMyTickets(list);
      })
      .catch(() => {
        // Keep silent if index/rules not yet published
      })
      .finally(() => {
        if (active) setLoadingTickets(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || submitting) return;

    setErrorMsg(null);
    setCreatedTicketId(null);
    setSubmitting(true);

    const matchedProduct = allAvailableProducts.find((p) => p.id === productId);
    const productName =
      productId === 'general'
        ? t.support.generalOption
        : matchedProduct?.name ?? 'General';

    try {
      const created = await createSupportTicket(user, {
        name,
        email,
        productId,
        productName,
        message,
      });
      setCreatedTicketId(created.id);
      setMyTickets((prev) => [created, ...prev].slice(0, 10));
      setMessage('');
      showToast(
        isKm ? 'បានផ្ញើសំណើជំនួយរួចរាល់' : 'Support ticket submitted',
        'success'
      );
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'INVALID_NAME') {
        setErrorMsg(isKm ? 'សូមបញ្ចូលឈ្មោះឲ្យបានត្រឹមត្រូវ។' : 'Please enter a valid name.');
      } else if (code === 'INVALID_EMAIL') {
        setErrorMsg(isKm ? 'សូមបញ្ចូលអ៊ីមែលឲ្យបានត្រឹមត្រូវ។' : 'Please enter a valid email address.');
      } else if (code === 'INVALID_MESSAGE') {
        setErrorMsg(
          isKm
            ? 'សូមសរសេរសារយ៉ាងតិច ៥ តួអក្សរ។'
            : 'Please write at least 5 characters in your message.'
        );
      } else {
        setErrorMsg(
          isKm
            ? 'មិនអាចផ្ញើសំណើបានទេ។ សូមព្យាយាមម្តងទៀត។'
            : 'Could not submit your ticket. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formatStatusLabel = (status: SupportTicketDocument['status']) => {
    if (status === 'resolved') return isKm ? 'ដោះស្រាយរួច' : 'Resolved';
    if (status === 'in-progress') return isKm ? 'កំពុងពិនិត្យ' : 'In Progress';
    return isKm ? 'កំពុងបើក' : 'Open';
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
                <div
                  aria-hidden={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-[color:var(--line)] px-5 py-4 text-sm leading-relaxed text-[color:var(--mut)]">
                      {item.a}
                    </div>
                  </div>
                </div>
              </ClayCard>
            );
          })}
        </div>

        {/* Contact / Support Ticket Form */}
        <div className="space-y-5 lg:col-span-6">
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

            {!user ? (
              <div className="mt-5 glass-well flex flex-col items-center gap-3 p-6 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--bronze)]">
                  <LogIn className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-[color:var(--tx)]">
                  {isKm ? 'ចូលគណនីដើម្បីផ្ញើសំណើ' : 'Sign in to contact support'}
                </p>
                <Link
                  to="/login"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-transparent bg-[color:var(--tx)] px-4 py-2 text-xs font-semibold text-[color:var(--bg)] transition-opacity hover:opacity-90"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{isKm ? 'ចូលគណនី' : 'Sign in'}</span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <ClayInput
                    label={t.support.nameLabel}
                    placeholder={t.support.namePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={80}
                    required
                  />
                  <ClayInput
                    label={t.support.emailLabel}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={160}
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
                    {allAvailableProducts.map((p) => (
                      <option
                        key={p.id}
                        value={p.id}
                        className="bg-[color:var(--ivory)] text-[color:var(--ink)]"
                      >
                        {p.name}
                      </option>
                    ))}
                    <option
                      value="general"
                      className="bg-[color:var(--ivory)] text-[color:var(--ink)]"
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
                  maxLength={2000}
                  required
                />

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
                    {errorMsg}
                  </p>
                )}

                <ClayButton type="submit" fullWidth disabled={submitting}>
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {submitting
                      ? isKm
                        ? 'កំពុងផ្ញើ...'
                        : 'Submitting...'
                      : t.support.submitBtn}
                  </span>
                </ClayButton>

                {createdTicketId && (
                  <div
                    role="status"
                    className="glass-well flex items-start gap-2.5 p-4 text-xs leading-relaxed text-[color:var(--mut)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-bold text-[color:var(--tx)]">
                        {isKm ? 'បានទទួលសំណើជំនួយរបស់អ្នក' : 'Support ticket created'}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[color:var(--tx-secondary)]">
                        #{createdTicketId}
                      </p>
                    </div>
                  </div>
                )}
              </form>
            )}
          </ClayCard>

          {/* Caller's Recent Tickets */}
          {user && (loadingTickets || myTickets.length > 0) && (
            <ClayCard compact className="p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[color:var(--mut)]">
                  {isKm ? 'សំណើថ្មីៗរបស់អ្នក' : 'Your Recent Tickets'}
                </h3>
                {loadingTickets && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[color:var(--mut)]" />
                )}
              </div>

              <ul className="divide-y divide-[color:var(--line)]">
                {myTickets.slice(0, 5).map((ticket) => (
                  <li key={ticket.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-[color:var(--tx)]">
                        {ticket.productName}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[color:var(--bronze)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatStatusLabel(ticket.status)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[color:var(--mut)]">
                      {ticket.message}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[color:var(--mut)]">
                      #{ticket.id}
                    </p>
                  </li>
                ))}
              </ul>
            </ClayCard>
          )}
        </div>
      </div>
    </div>
  );
}
