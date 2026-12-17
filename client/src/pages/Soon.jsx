import Icon from "../components/Icons.jsx";
export default function Soon({ title, stage, icon = "clock" }) {
  return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand-soft text-brand-text"><Icon name={icon} size={22} /></span>
      <h1 className="mb-1">{title}</h1>
      <p className="text-muted">Bu bo'lim {stage}da qo'shiladi.</p>
    </div>
  );
}
