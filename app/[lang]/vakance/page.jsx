import VacancyList from 'components/VacancyList';
import { Logo } from 'components/shared';
import { getVacancies } from 'lib/vacancies';
import { SITE } from 'lib/seo/pages';
import { MUTED, INK, LIME, ui } from 'lib/theme';

export const dynamicParams = false;
export const revalidate = 3600;
export const maxDuration = 60;
// Ukrainian only: Czech speakers have the original site
export const generateStaticParams = () => [{ lang: 'uk' }];

const title = 'Вакансії в Чехії для українців: свіжі дані Úřad práce';
const description = 'Свіжі вакансії чеського Úřad práce українською: Прага, Брно, Острава, Пльзень, Ліберець. Зарплата, місто й посилання на оригінал.';
export const metadata = {
  title, description,
  alternates: { canonical: '/uk/vakance' },
  openGraph: { type: 'website', siteName: 'ÚkolHub', title, description, url: `${SITE}/uk/vakance`, locale: 'uk_UA', images: ['/og.png'] },
};

export default async function Page() {
  const vacancies = await getVacancies();
  return (
    <main style={ui.page}>
      <div style={ui.wrap}>
        <Logo href="/" />
        <header style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 780 }}>
          <h1 style={{ ...ui.h, fontSize: 'clamp(30px, 5vw, 50px)', lineHeight: 1.12, letterSpacing: -1.5 }}>Вакансії в Чехії українською</h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65, color: '#C9CDE0' }}>Це оголошення з відкритих даних чеського Úřad práce, які роботодавці позначили як доступні для людей не з ЄС. Відгукуєтеся напряму роботодавцю на офіційному сайті.</p>
        </header>
        <VacancyList vacancies={vacancies} />
        <section style={{ ...ui.card, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ maxWidth: 620 }}><h2 style={{ ...ui.h, fontSize: 22 }}>Шукаєте підробіток?</h2><p style={{ margin: '8px 0 0', color: '#C9CDE0' }}>Зареєструйтеся як майстер і відгукуйтеся на завдання від людей поруч. Без комісії.</p></div>
          <a href="/?auth=worker" style={{ ...ui.btn, background: LIME, color: INK }}>Зареєструватися</a>
        </section>
        <footer style={{ color: MUTED, fontSize: 13, lineHeight: 1.6 }}>
          Джерело: <a href="https://data.mpsv.cz/web/data/otevrena-data1" rel="noopener" style={{ color: MUTED }}>відкриті дані MPSV</a>, оновлюємо щодня. Назви професій перекладено, чеська назва вказана поруч. ÚkolHub не є роботодавцем чи агентством праці. Перед відгуком перевірте умови в оригіналі.
        </footer>
      </div>
    </main>
  );
}
