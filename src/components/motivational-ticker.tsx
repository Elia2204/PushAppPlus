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
];

// We repeat the phrases to create a seamless loop
const repeatedPhrases = [...motivationalPhrases, ...motivationalPhrases];

export default function MotivationalTicker() {
  return (
    <div className="fixed bottom-0 left-0 right-0 h-10 bg-primary text-primary-foreground flex items-center overflow-hidden z-20">
      <div className="whitespace-nowrap animate-marquee">
        {repeatedPhrases.map((phrase, index) => (
          <span key={index} className="mx-8 text-sm font-medium">
            {phrase}
          </span>
        ))}
      </div>
      <div className="absolute top-0 left-0 whitespace-nowrap animate-marquee" style={{ animationDelay: '15s' }}>
        {repeatedPhrases.map((phrase, index) => (
          <span key={index} className="mx-8 text-sm font-medium">
            {phrase}
          </span>
        ))}
      </div>
    </div>
  );
}
