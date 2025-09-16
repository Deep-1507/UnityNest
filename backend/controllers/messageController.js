import { Router } from 'express';

import messageRouter from '../routes/messages.js';

const router = Router()

router.use('/message',messageRouter);

export default router;