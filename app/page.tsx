"use client";


export default function Page(){

  async function FormSubmission(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("button worked");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get("name");
    const email = formData.get("email");
    const description = formData.get("description");

    if (!name || !email || !description) return;

    console.log(name, email, description);

    try {
      const response = await fetch("/api/sendmail", {
        method: "POST", // <- MUST be POST
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({to: email, subject: name, body: description}),
      });

      const data = await response.json(); // <- safely parse JSON
      console.log(data);
    } catch (err) {
      console.error("Error sending mail:", err);
    }
  }


  return(<div className="relative w-screen h-screen flex flex-col items-center justify-center bg-black/98">
    <form onSubmit={(e) => FormSubmission(e)} className="relative rounded-2xl border border-white/40 flex flex-col items-center p-12">
      <h1 className="text-3xl text-white/95 font-semibold font-sans">API SENDER</h1>
      <label htmlFor="name" className="text-white/85 p-2">Username</label>
      <input type="text" placeholder="Username" name="name" className="py-2 text-white/90 bg-white/10 rounded-full px-6" />
      <label htmlFor="email" className="text-white/85 p-2">Email</label>
      <input type="text" placeholder="Email" name="email" className="py-2 text-white/90 bg-white/10 rounded-full px-6" />
      <label htmlFor="description" className="text-white/85 p-2">Description</label>
      <input type="text" placeholder="Description" name="description" className="py-2 text-white/90 bg-white/10 rounded-full px-6" />
      <input type="submit" value="Submit" className="text-black mt-8 w-[60%] rounded-full bg-white/90 font-bold py-1 hover:text-white/95 hover:bg-transparent border border-white/85" />
      </form>
  </div>)
}