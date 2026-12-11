import SectionCard from '../components/SectionCard';

export default function About() {
  return (
    <div className="max-w-2xl space-y-6">
      <SectionCard title="About Rivet">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          Rivet is an AI Sales Operations Assistant created by Quintin G. The purpose of this app is to demonstrate the capabilities of an AI-powered application to manage business data and answer questions about that data in everyday language — customers, orders, invoices, inventory, and products.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          Rivet pulls live data at all times. Both the live dashboard tables and Ask Rivet are connected to an external, online secured database — there is no static or demo dataset in use. All database credentials and API keys remain strictly server-side and are never exposed to the browser.
        </p>
      </SectionCard>
      <SectionCard title="Fictional business & data notice">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          Book Alts Industrial is a purely fictional business created for demonstration purposes. While the application queries live database records, all company names, orders, invoices, and inventory figures represent sample business data for a fictional company.
        </p>
      </SectionCard>
    </div>
  );
}
