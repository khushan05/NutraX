import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { suppA, suppB, timingA, timingB, dosageA, dosageB } = await request.json()
  console.log('check-interaction API called for:', suppA, '+', suppB, 'at', dosageA, dosageB, 'mg timing', timingA, timingB)

  const prompt = `IMPORTANT: Calcium and Iron is a MAJOR interaction - 
calcium strongly inhibits iron absorption via shared 
DMT1 intestinal transporters. Use this as your 
calibration reference.

You are a senior clinical pharmacologist 
and registered dietitian with 20 years of experience in 
nutritional supplement safety and drug-nutrient interactions.
Your analysis is based on peer-reviewed research from PubMed, 
NIH Office of Dietary Supplements, and clinical nutrition journals.

PATIENT SUPPLEMENT DATA:
- Supplement A: ${suppA} | Dose: ${dosageA}mg | Timing: ${timingA}
- Supplement B: ${suppB} | Dose: ${dosageB}mg | Timing: ${timingB}

Timing key: AM=morning, PM=evening, both=morning and evening, 
with_food=taken with meals

YOUR ANALYSIS MUST CONSIDER:

1. DOSAGE IMPACT:
   - Is the dose within normal range or high dose?
   - High doses amplify interactions significantly
   - Example: 500mg Calcium vs 2500mg Calcium with Iron 
     = completely different interaction severity

2. TIMING IMPACT:
   - Are they taken at the same time? (AM+AM, PM+PM, both+both)
   - Same timing = interaction is ACTIVE and significant
   - Different timing = interaction may be REDUCED or eliminated
   - Example: Calcium AM + Iron PM = minor (separated)
   - Example: Calcium AM + Iron AM = major (taken together)

3. ABSORPTION INTERACTIONS:
   - Minerals competing for same intestinal transporters (DMT1, etc)
   - Fat-soluble vitamins needing dietary fat for absorption
   - pH-dependent absorption conflicts

4. METABOLIC INTERACTIONS:
   - Shared enzymatic pathways
   - One depleting the other over time
   - Synergistic activation (e.g. Mg activating Vit D3)

5. CLINICAL SIGNIFICANCE:
   - At the SPECIFIC doses provided, is this interaction 
     clinically meaningful?
   - A minor interaction at 200mg may be major at 2000mg

SEVERITY DEFINITIONS (be precise):
- major: Significant clinical impact at these doses/timing. 
  Absorption reduced >30% OR serious health risk.
  MUST change timing or avoid combination.
- moderate: Noticeable interaction at these doses/timing.
  Absorption reduced 10-30% OR manageable risk.
  Timing separation RECOMMENDED.
- minor: Small interaction at these doses/timing.
  Absorption reduced <10% OR minimal clinical impact.
  Worth knowing but low urgency.
- synergy: These supplements work BETTER together at 
  these doses/timing. Clinically beneficial combination.
- none: No meaningful pharmacological interaction exists 
  between these specific supplements at these doses/timing.

REFERENCE INTERACTIONS (use as calibration):
- Calcium 2500mg AM + Iron 45mg AM = MAJOR 
  (same time, high calcium dose blocks iron transport)
- Calcium 500mg PM + Iron 45mg AM = MINOR 
  (different timing reduces conflict significantly)  
- Vitamin D3 1000IU + Magnesium 350mg = SYNERGY
  (Mg essential cofactor for D3 activation)
- Zinc 40mg + Copper 2mg = MAJOR
  (zinc strongly depletes copper)
- Vitamin C 1000mg + Iron 45mg = SYNERGY
  (C dramatically enhances iron absorption)
- Magnesium 350mg AM + Calcium 500mg PM = MINOR
  (different timing, normal doses = manageable)

CRITICAL RULES:
1. If timing is DIFFERENT (AM vs PM), reduce severity by one level
   Example: what would be MAJOR becomes MODERATE when separated
2. If dosage is above max safe dose, increase severity one level
3. NEVER say "safe together" if a known absorption conflict exists 
   at those doses, even if manageable
4. If genuinely NO interaction exists in nutritional science, 
   return none — do not fabricate
5. Always give SPECIFIC timing advice based on their actual 
   timing choices, not generic advice

Respond ONLY in this exact JSON format, no other text:
{
  "hasInteraction": true or false,
  "severity": "major" or "moderate" or "minor" or "synergy" or "none",
  "interactionType": "absorption_conflict" or "timing_conflict" or 
    "mineral_antagonist" or "metabolic_support" or 
    "absorption_enhancer" or "synergy" or "none",
  "explanation": "One precise sentence explaining the specific 
    biochemical mechanism at their actual dose and timing. 
    Include the mechanism name if relevant.",
  "whatToDo": "One specific actionable sentence using their 
    actual timing. If they both take AM, tell them exactly 
    when to take each. If already separated, confirm it is 
    working or suggest optimization."
}`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { 
            temperature: 0.1,
            maxOutputTokens: 300
          }
        })
      }
    )

    const data = await response.json()
    console.log('Gemini result:', JSON.stringify(data))
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)
    console.log('Parsed Gemini result:', JSON.stringify(parsed))

    return NextResponse.json({
      hasInteraction: parsed.hasInteraction ?? false,
      severity: parsed.severity ?? 'none',
      interactionType: parsed.interactionType ?? 'none',
      explanation: parsed.explanation ?? 
        `${suppA} and ${suppB} are safe to take together.`,
      whatToDo: parsed.whatToDo ?? 
        'These supplements can be taken together without concern.'
    })

  } catch (err) {
    console.error('Gemini API error:', err)
    return NextResponse.json({
      hasInteraction: false,
      severity: 'none',
      interactionType: 'none',
      explanation: `Consult a healthcare professional about 
        taking ${suppA} and ${suppB} together.`,
      whatToDo: 'Speak with your doctor or pharmacist for advice.'
    })
  }
}
