import RenoView from '../../components/RenoView';

export const metadata = {
  title: 'Rekonstrukce na klíč · Proficomplet × ÚkolHub',
  description: 'Rekonstrukce bytů, koupelen a kuchyní na klíč: bourání, elektro, voda, obklady, podlahy, dovoz materiálu a odvoz suti. Pošlete poptávku a získejte rozpočet.',
  alternates: { canonical: '/rekonstrukce' },
  openGraph: { title: 'Rekonstrukce na klíč · Proficomplet × ÚkolHub', description: 'Parta Proficomplet ve spolupráci s ÚkolHub. Jedna parta udělá všechno: od bourání po úklid. Pošlete poptávku a získejte rozpočet.', url: '/rekonstrukce', images: ['/reno/bath-after.jpg'] },
};

export default function RenovationPage() {
  return <RenoView />;
}
