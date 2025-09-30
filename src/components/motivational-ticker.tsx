'use client';

const motivationalPhrases = [
  "La disciplina è il ponte tra gli obiettivi e la realizzazione.",
  "La fatica di oggi è la forza di domani.",
  "Non contare i giorni, fai in modo che i giorni contino.",
  "Il corpo realizza ciò che la mente crede.",
  "La differenza tra l'impossibile e il possibile sta nella determinazione di una persona.",
  "Spingi te stesso, perché nessun altro lo farà per te.",
  "Il successo è la somma di piccoli sforzi ripetuti giorno dopo giorno.",
  "Cadi sette volte, rialzati otto.",
  "Il dolore è temporaneo, l'orgoglio è per sempre.",
  "Non aspettare l'opportunità, creala.",
  "L'unico allenamento sbagliato è quello che non fai.",
  "Sii più forte delle tue scuse.",
  "Ogni passo conta, non importa quanto piccolo.",
  "La trasformazione inizia dove finisce la tua zona di comfort.",
  "Fatto è meglio di perfetto."
];

export default function MotivationalTicker() {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-10 bg-black text-white flex items-center overflow-x-hidden z-20">
      <div className="whitespace-nowrap animate-marquee flex">
        <div className="flex">
            {motivationalPhrases.map((phrase, index) => (
            <span key={`p1-${index}`} className="mx-8 text-sm font-medium">
                {phrase}
            </span>
            ))}
        </div>
        <div className="flex" aria-hidden="true">
            {motivationalPhrases.map((phrase, index) => (
            <span key={`p2-${index}`} className="mx-8 text-sm font-medium">
                {phrase}
            </span>
            ))}
        </div>
      </div>
    </div>
  );
}
