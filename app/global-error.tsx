'use client' // Error boundaries must be Client Components
 
export default function GlobalError({
//   error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    // global-error must include html and body tags
    <html>
      <body>
           <div className="w-full h-screen">
      <div className="flex flex-col items-center justify-center space-y-4 h-full">
        <h1 className="text-3xl text-center">Something went wrong 😔</h1>

        {/* <pre>{error.message || JSON.stringify(error)}</pre> */}
        {/* <button onClick={() => navigate(-1)}>Click here to go back</button> */}
        <button onClick={() => reset()}>Click here to go back</button>
      </div>
    </div>
      </body>
    </html>
  )
}