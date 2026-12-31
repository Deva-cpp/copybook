// The recipes. `packages` lists what a recipe installs, exactly as Import Duty expects it.
export const RECIPES = [
  {
    id: "fetch-json", title: "Fetch JSON with a timeout", language: "JavaScript", written: "2025-03", install: "", packages: [],
    note: "Built into Node.js 18 and newer, so there is nothing to install.",
    code: `const response = await fetch(url, {signal: AbortSignal.timeout(5000)});
if (!response.ok) throw new Error(\`Server answered \${response.status}\`);
const data = await response.json();`,
  },
  {
    id: "post-form", title: "Send a form to a web API", language: "JavaScript", written: "2019-04", install: "npm install request", packages: [{ ecosystem: "npm", name: "request" }],
    note: "An older recipe. The fetch-json recipe shows the built-in way to make requests.",
    code: `const request = require("request");
request.post({url, form: {name: "Asha"}}, (error, response, body) => {
  if (error) throw error;
  console.log(body);
});`,
  },
  {
    id: "validate-input", title: "Check user input against a schema", language: "JavaScript", written: "2025-08", install: "npm install zod", packages: [{ ecosystem: "npm", name: "zod" }],
    note: "safeParse returns the problems instead of throwing.",
    code: `import {z} from "zod";
const Signup = z.object({email: z.string().email(), age: z.number().int().min(18)});
const result = Signup.safeParse(input);
if (!result.success) console.log(result.error.issues);`,
  },
  {
    id: "read-csv", title: "Read a CSV file into objects", language: "JavaScript", written: "2025-01", install: "npm install csv-parse", packages: [{ ecosystem: "npm", name: "csv-parse" }],
    note: "Reads the whole file at once. For very large files, use the package's stream version.",
    code: `import {readFileSync} from "node:fs";
import {parse} from "csv-parse/sync";
const rows = parse(readFileSync("people.csv"), {columns: true, skip_empty_lines: true});`,
  },
  {
    id: "resize-image", title: "Resize a photo for the web", language: "JavaScript", written: "2025-06", install: "npm install sharp", packages: [{ ecosystem: "npm", name: "sharp" }],
    note: "Never enlarges a small photo.",
    code: `import sharp from "sharp";
await sharp("photo.jpg").rotate().resize({width: 1200, withoutEnlargement: true}).webp({quality: 80}).toFile("photo.webp");`,
  },
  {
    id: "pdf-text-old", title: "Get the text out of a PDF (2022 version)", language: "Python", written: "2022-09", install: "pip install PyPDF2", packages: [{ ecosystem: "pypi", name: "pypdf2" }],
    note: "An older recipe. pdf-text is the current version.",
    code: `from PyPDF2 import PdfReader
text = "\\n".join(page.extract_text() for page in PdfReader("report.pdf").pages)`,
  },
  {
    id: "pdf-text", title: "Get the text out of a PDF", language: "Python", written: "2025-05", install: "pip install pypdf", packages: [{ ecosystem: "pypi", name: "pypdf" }],
    note: "Scanned pages have no text to extract.",
    code: `from pypdf import PdfReader
text = "\\n".join(page.extract_text() for page in PdfReader("report.pdf").pages)`,
  },
  {
    id: "retry", title: "Try again when a call fails", language: "Python", written: "2025-02", install: "pip install tenacity", packages: [{ ecosystem: "pypi", name: "tenacity" }],
    note: "Waits longer after each failure and stops after five attempts.",
    code: `from tenacity import retry, stop_after_attempt, wait_exponential

@retry(stop=stop_after_attempt(5), wait=wait_exponential(max=30))
def send():
    call_the_api()`,
  },
];
