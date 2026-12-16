# Web Development - Semester 3

A collection of semester coursework and practice exercises covering browser-based HTML, CSS, and JavaScript alongside Node.js backend fundamentals. The examples are independent; this repository does not have one combined application or a single start command.

## What you'll find

- **Browser exercises:** calculator, student management, quiz, multiplication, and HTML pages demonstrating keyboard, mouse, and window events.
- **JavaScript and Node.js fundamentals:** functions, DOM interaction, events and `EventEmitter`, asynchronous execution, and file-system operations.
- **HTTP and Express:** basic Node.js HTTP servers, Express page routes, request logging middleware, and 404 handling.
- **APIs and data:** in-memory student and book CRUD APIs, a GraphQL student API, and a Mongoose-backed student API.

## Repository guide

| Path | Contents |
| --- | --- |
| `ass1.html` | Browser-only student management demo with search and branch filters. |
| `assingment/assingment1.html` | QuickCheck multiple-choice quiz with a timer and score display. |
| `assingment/assingment2.js` | Student activity events and Node.js event-loop ordering demonstration. |
| `assingment/student-api/assingment3.js` | Express CRUD API for an in-memory student list (`/api/students`). |
| `assingment/student-api/assingment4.js` | Express request-logging middleware and HTML page routes; expects a `views/` directory beside the script. |
| `SET-APracticalMT1.html` and `SET-APracticalMT1.js` | Student Library browser UI and a Node.js HTTP book CRUD API. |
| `server_express.js` and `home.html`, `about.html`, `contact.html` | Express routes serving the root-level pages. |
| `dom.js` | A second basic Express page-serving example. |
| `exp6/my-express-app/` | Express routes, request-logging middleware, 404 handling, and Home/About/Contact views. |
| `graphql.js` | GraphQL student queries and mutations, with the GraphiQL browser interface enabled. |
| `mongodb/studentApp.js` | Express student CRUD API backed by MongoDB through Mongoose. |
| `EXP1.js`, `coding.js`, `evenloop.js`, `exp3.js` | Node.js `EventEmitter`, student activity events, and asynchronous event-loop examples. |
| `exp2.js` | Basic Node.js HTTP server with GET, POST, PUT, and DELETE operations on `/data`. |
| `exp2..js` and `fsmodule/` | Node.js file-system exercises using callback, synchronous, and promise-based APIs. |
| `calculator.html`, `function.html`, `function1.html`, `keyboard.html`, `mouseevents.html`, `window.html` | Standalone browser interaction and JavaScript practice pages. |
| `subject.html` | Student-management and marks-entry practice. |

## Requirements

- Node.js and npm for the server-side examples.
- MongoDB running locally for `mongodb/studentApp.js`.
- A modern browser for the standalone HTML exercises.

## Setup

Install the root project dependencies from the repository directory:

```bash
npm install
```

The root `package.json` includes Express, GraphQL, `express-graphql`, and Mongoose. The student API folder also has its own `package.json`; if you want to install that example independently, run:

```bash
npm install --prefix assingment/student-api
```

## Running examples

Run each server from the repository root in a separate terminal. Stop a server before starting another example that uses the same port.

### Express pages

```bash
node server_express.js
```

Open `http://localhost:3000/`, `http://localhost:3000/about`, or `http://localhost:3000/contact`.

The middleware example can be run with:

```bash
node exp6/my-express-app/server.js
```

It also uses port `3000` and serves the same three paths. `dom.js` is another Express page-serving example on port `3000`. `assingment/student-api/assingment4.js` also uses port `3000`, but its expected local `views/` directory is not included.

### Student REST API

```bash
node assingment/student-api/assingment3.js
```

This listens on port `3000` and provides:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/students` | List students |
| `GET` | `/api/students/:id` | Get a student |
| `POST` | `/api/students` | Add a student |
| `PUT` | `/api/students/:id` | Update a student |
| `DELETE` | `/api/students/:id` | Delete a student |

### Student Library and book API

```bash
node SET-APracticalMT1.js
```

Open `http://localhost:3000/` for the Library UI. The `/books` API supports listing/filtering books and creating, updating, and deleting them.

### GraphQL API

```bash
node graphql.js
```

Open `http://localhost:4000/graphql` to use GraphiQL. The API has student queries and mutations; its sample data is held in memory.

### MongoDB student API

```bash
node mongodb/studentApp.js
```

The server listens on port `5000` and connects to `mongodb://localhost:27017/studentDB`. Start MongoDB first. Student records are stored in the `students` collection.

### Other Node.js servers

- `node exp2.js` starts the `/data` HTTP-method example on port `3000`.
- `node coding.js` starts a basic HTTP server on port `3000`.
- `node evenloop.js` starts an interactive command-line student activity demo.

The ports are defined in the individual source files. Only run one of the port-`3000` servers at a time.

### Browser exercises

Open a standalone `.html` file directly in a browser. These pages are not served by a common frontend development server.

## Notes

- Most demo APIs use in-memory sample data, which resets when the process restarts.
- The root `npm test` script is a placeholder and exits with an error; no automated test suite is configured.
- `function.html` references `function.js`, which is not included in the repository; `function1.html` contains a separate inline multiplication exercise.
- The exercises are standalone learning examples, and some are works in progress rather than production-ready applications.
- Keep local credentials and configuration in `.env`; do not commit secrets.
