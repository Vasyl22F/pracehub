import WorkerView from '../../../components/WorkerView';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: 'Профіль майстра · ÚkolHub', robots: { index: false, follow: true } };

export default async function WorkerPage({ params }) {
  const { id } = await params;
  return <WorkerView id={UUID.test(id) ? id : null} />;
}
