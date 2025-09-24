import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient, SupabaseClient } from 'jsr:@supabase/supabase-js@2.49.8'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

Deno.serve(async () => {

  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  const responseA = await supabase.storage
    .from('tmp')
    .move(
      'uploads/a.jpg', // from `tmp/uploads/a.jpg` 
      'images/a.jpg',  // to `media/images/a.jpg`
      { 
        destinationBucket: 'media' 
      }
    )
  console.log("Move a result", { responseA })

  // will work, with image moving to `media/images/a.jpg`

  const responseB = await supabase.storage
    .from('tmp')
    .move(
      'deeply/nested/item/b.jpg', // from
      'images/deeply/nested/item/b.jpg', // to
      { 
        destinationBucket: 'media' 
      }
    )
  console.log("Move b result", { responseB })

  // will fail, ending up with
  // - media/images/deeply/nested/item/ <-- an empty folder
  // - media/images/deeply/nested/item  <-- an image that does not actually exits

  const responseC = await supabase.storage
    .from('tmp')
    .move(
      'uploads/c.jpg', // from
      'deeply/nested/item/c.jpg', // to
      { 
        destinationBucket: 'media' 
      }
    )
  console.log("Move c result", { responseC })

  // will fail, ending up with
  // - media/images/deeply/nested/item/ <-- an empty folder
  // - media/images/deeply/nested       <-- an image that does not actually exits

  return new Response(
    JSON.stringify({responseA, responseB, responseC}),
    { headers: { "Content-Type": "application/json" } },
  )
})

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/move-media' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

*/
