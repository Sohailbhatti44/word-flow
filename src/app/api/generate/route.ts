import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/utils/supabase/server'

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { keywords, intent, tone, wordCount, referenceLink } = await req.json()

        if (!keywords) {
            return NextResponse.json({ error: 'Keywords are required' }, { status: 400 })
        }

        const prompt = `
            Write a high-quality article based on the following details:
            - Keywords: ${keywords}
            - Intent: ${intent}
            - Tone: ${tone}
            - Target Word Count: ${wordCount || 1000} words
            ${referenceLink ? `- Reference Website: ${referenceLink}` : ''}

            Requirement:
            - Use proper Markdown headings (H1, H2, H3).
            - The content should be informative, engaging, and well-structured.
            - If a reference website is provided, incorporate relevant context from it (if you have knowledge of it) or style the content to complement it.
            - Ensure the article length is close to the requested ${wordCount} words.
        `

        let content = ''
        let errors: string[] = []

        // 1. Try OpenAI if key is set
        const openAIKey = process.env.OPENAI_API_KEY
        if (openAIKey && openAIKey !== 'your_openai_key' && openAIKey.startsWith('sk-')) {
            try {
                const openai = new OpenAI({ apiKey: openAIKey })
                const completion = await openai.chat.completions.create({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: 'You are a professional content writer and SEO expert.' },
                        { role: 'user', content: prompt },
                    ],
                })
                content = completion.choices[0].message.content || ''
            } catch (err: any) {
                console.error('OpenAI Error:', err.message)
                errors.push(`OpenAI: ${err.message}`)
            }
        } else {
            errors.push('OpenAI: Key missing or invalid (must start with sk-)');
        }

        // 2. Try Gemini if OpenAI failed or was skipped
        const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
        if (!content && geminiKey && geminiKey !== 'your_gemini_key' && geminiKey.startsWith('AIza')) {
            try {
                const genAI = new GoogleGenerativeAI(geminiKey)
                const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
                const result = await model.generateContent(prompt)
                content = result.response.text()
            } catch (err: any) {
                console.error('Gemini Error:', err.message)
                errors.push(`Gemini: ${err.message}`)
            }
        } else if (!content) {
            errors.push('Gemini: Key missing or invalid (must start with AIza)');
        }

        if (!content) {
            return NextResponse.json({
                error: `Generation failed. Details: ${errors.join(' | ')}`
            }, { status: 500 })
        }

        return NextResponse.json({ content })

    } catch (error: any) {
        console.error('API Route Error:', error)
        return NextResponse.json({ error: 'Server Error: ' + error.message }, { status: 500 })
    }
}
