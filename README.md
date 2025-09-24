# An isolated test case showing supabase storage move failing.

[Here is a video](https://www.loom.com/share/6708fad491cd426690f316092f46d755?sid=26ee80f7-c862-4c38-9d24-9d279fa2c04d) of this repo demonstrating the issue.

To run this yourself,

- download the repo
- start the project
  - `npm install`
  - `npx supabase start`
  - `npx supabase functions serve`
- invoke the function
  ```
  curl -i --location --request POST 'http://127.0.0.1:54321/functions/v1/move-media' \
    --header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'
  ```
- if you need to rerun it, you can easily reset supabase with:
  - `npx supabase db reset && npx supabase functions serve`

