import SectionCard from '../components/SectionCard';

export default function About() {
  return (
    <div className="max-w-2xl space-y-6">
      <SectionCard title="About Rivet">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          Rivet is the AI Sales Operations Assistant for Book Alts Industrial. Ask questions in everyday language about customers, orders, invoices, inventory, and products. Rivet answers through your existing n8n AI Agent, which retrieves information from your connected database.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          Rivet does not connect to the database directly. All credentials stay on the server side in n8n.
        </p>
      </SectionCard>
      <SectionCard title="Data notice">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">Rivet uses connected business data to answer questions. Verify important financial or operational decisions against your source records.</p>
      </SectionCard>
    </div>
  );
}
