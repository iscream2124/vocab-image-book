import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const supabase = await createClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { wordId, word } = body as { wordId: string; word: string }

  if (!wordId || !word) {
    return NextResponse.json({ error: 'wordId and word are required' }, { status: 400 })
  }

  // Mark as generating
  await supabase
    .from('words')
    .update({ status: 'generating', updated_at: new Date().toISOString() })
    .eq('id', wordId)
    .eq('user_id', user.id)

  try {
    // Generate image with DALL-E 3
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: `A clear, simple, educational illustration of the English word "${word}". Clean white background, suitable for a vocabulary flashcard. No text in the image.`,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      response_format: 'b64_json',
    })

    const b64 = response.data![0].b64_json!
    const buffer = Buffer.from(b64, 'base64')
    const storagePath = `${user.id}/${wordId}.png`

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('word-images')
      .upload(storagePath, buffer, {
        contentType: 'image/png',
        upsert: true,
      })

    if (uploadError) throw uploadError

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('word-images')
      .getPublicUrl(storagePath)

    // Update word record
    await supabase
      .from('words')
      .update({
        image_url: urlData.publicUrl,
        image_storage_path: storagePath,
        status: 'done',
        updated_at: new Date().toISOString(),
      })
      .eq('id', wordId)
      .eq('user_id', user.id)

    return NextResponse.json({ imageUrl: urlData.publicUrl })
  } catch (err) {
    console.error('Image generation error:', err)

    await supabase
      .from('words')
      .update({ status: 'error', updated_at: new Date().toISOString() })
      .eq('id', wordId)
      .eq('user_id', user.id)

    return NextResponse.json({ error: 'Image generation failed' }, { status: 500 })
  }
}
