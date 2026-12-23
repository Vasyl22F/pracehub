import { getVacancies } from 'lib/vacancies';

// Not cached itself, so the daily cron (vercel.json) refreshes the stored list before the morning
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Used by the admin panel to prepare posts for groups. Public open data only.
export async function GET() {
  return Response.json(await getVacancies());
}
