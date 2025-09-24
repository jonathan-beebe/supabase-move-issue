import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2.49.8'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!





type MoveStorageItemProps = {
  supabase: SupabaseClient
  fromBucket: string
  fromFilePath: string
  toBucket: string
  toFilePath: string
}

type MoveMediaResponse = { data: { path: string } | null; error: Error | null }

const moveStorageItem = async ({
  supabase,
  fromBucket,
  fromFilePath,
  toBucket,
  toFilePath,
}: MoveStorageItemProps): Promise<MoveMediaResponse> => {
    console.log(`will move media from ${fromBucket}/${fromFilePath} to ${toBucket}/${toFilePath}`)

    // Copy the item to the new location
    const copyResponse = await supabase.storage
      .from(fromBucket)
      .copy(
        fromFilePath,
        toFilePath, 
        { destinationBucket: toBucket }
      )

    if (!copyResponse.data.path || copyResponse.error !== null) {
      console.error("❌ error copying file:", copyResponse.error)
      return copyResponse
    }
    else {
      console.log(`did copy file to ${copyResponse.data.path}`)
    }

    // If the copy was successful, delete the original item

    console.log(`will delete original file at ${fromBucket}/${fromFilePath}`)

    const deleteResponse = await supabase.storage
      .from(fromBucket)
      .remove([fromFilePath])

    if (deleteResponse.error) {
      console.error("❌ error deleting original file after copy:", deleteResponse.error)
    }
    else {
      console.log(`did delete original file at ${fromBucket}/${fromFilePath}`)
    }

    return copyResponse
}






Deno.serve(async () => {

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const copyResponseA = await moveStorageItem({
    supabase,
    fromBucket: 'tmp',
    fromFilePath: 'uploads/a.jpg',
    toBucket: 'media',
    toFilePath: 'images/a.jpg',
  })
  console.log("copy a result", { copyResponseA })

  const copyResponseB = await moveStorageItem({
    supabase,
    fromBucket: 'tmp',
    fromFilePath: 'deeply/nested/item/b.jpg',
    toBucket: 'media',
    toFilePath: 'images/deeply/nested/item/b.jpg',
  })
  console.log("copy b result", { copyResponseB })

  const copyResponseC = await moveStorageItem({
    supabase,
    fromBucket: 'tmp',
    fromFilePath: 'uploads/c.jpg',
    toBucket: 'media',
    toFilePath: 'deeply/nested/item/c.jpg',
  })
  console.log("copy c result", { copyResponseC })

  return new Response(
    JSON.stringify({ copyResponseA, copyResponseB, copyResponseC }),
    { headers: { "Content-Type": "application/json" } },
  )
})

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/copy-media' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

*/
