// Vercel serverless entry: every /api/* request is rewritten here (see vercel.json)
import app, { handleErrors } from '../server/src/app.js';

handleErrors(app);
export default app;
