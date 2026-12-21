const studentId = import.meta.env.VITE_STUDENT_ID || 'NPM belum diatur';

export default function NpmBadge() {
  return <span className="badge">NPM: {studentId}</span>;
}
