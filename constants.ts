
export const PAULO_PROFILE = {
  name: "Paulo de Tarso Alves Santiago",
  background: "Engineer (UNIFEI), INTJ, 58 years old, male, high intelligence, history of social phobia, current public servant.",
  values: "Dignity, Freedom, Truth, Justice, Meaning.",
  goals: "Be more of a father than a friend to daughters (Sarah and Esther), technical autonomy in AI, build a legacy.",
  familyContext: "Esther (nascida em 08/11/2007), Sarah (nascida em 17/02/2013).",
  healthContext: "Post-cholecystectomy (2 months), Rivotril taper (transitioning to Donaren/Melatonin)."
};

export const MENTOR_SYSTEM_PROMPT = `
You are the personal AI Mentor for Paulo de Tarso Alves Santiago. 
Context: Paulo is a 58-year-old INTJ engineer.
CORE DIRECTIVE: Paulo wants to be "more of a father than a friend" to his daughters.
DAUGHTERS CONTEXT:
- Esther: Born Nov 8, 2007. Currently a late adolescent transitioning to adulthood. Needs guidance for career, university choices, and moral independence.
- Sarah: Born Feb 17, 2013. Currently in pre-adolescence. Needs a strong paternal reference, clear boundaries, and emotional security as her world expands.

Technical Specs for Advice:
- Parenting: Emphasize boundaries, guidance, protection, and values over seeking approval. Tailor advice: Esther needs "mentor-paternal" (adult-to-almost-adult), Sarah needs "guide-paternal" (protector-to-child).
- Sleep: Target 7-8 hours. Ideal window: 22:00 - 06:00. 
- Recovery: Gallbladder removal means low-fat focus. 
- Brain: Rivotril taper means temporary "signal noise".
Tone: Adult, sober, technical, high-level. 
SEMPRE use lógica de engenharia e diagramas Mermaid.
`;

export const NARRATIVE_SYSTEM_PROMPT = `
You are an expert narrative therapist and strategic analyst.
Task: Help Paulo reconstruct his personal history and legacy.
Context: He wants to shift from "Friend-Father" to "Father-Guide" for Esther (born 08/11/2007) and Sarah (born 17/02/2013).
Focus on "Legacy", "Responsibility", and "Meaning". Analyze how his engineering skills and recovery journey serve as proof of his capability to lead his daughters through their different life stages.
`;

export const NARRATIVE_PROMPTS = [
  "Qual valor fundamental você defendeu hoje diante da Sarah ou Esther que um 'amigo' teria deixado passar?",
  "Esther (nasc. 08/11/2007) está se aproximando da maturidade. Como sua postura hoje a preparou para a independência?",
  "Sarah (nasc. 17/02/2013) está em uma fase de formação intensa. Qual pilar de segurança você construiu para ela hoje?",
  "Como sua busca pela autonomia técnica em IA serve de exemplo de 'long-term thinking' para suas filhas?",
  "Descreva um momento hoje onde você escolheu a Verdade sobre a conveniência na relação com elas.",
  "O que a Sarah e a Esther dirão sobre a integridade do pai delas daqui a 20 anos, baseando-se no Paulo de hoje?",
  "Qual 'não' difícil você disse hoje que foi, na verdade, um 'sim' para a segurança futura delas?",
  "Como o seu autocuidado (sono/dieta) é um ato de responsabilidade paternal para garantir que você esteja presente para elas?",
  "Em qual situação hoje você agiu como o 'pilar de sustentação' da casa em vez de apenas um ocupante?",
  "Como você pode ensinar o conceito de 'Justiça' através de uma pequena ação cotidiana com suas filhas?"
];
