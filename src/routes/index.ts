import { Router } from 'express';
import auth from './auth.routes.js';
import user from './user.routes.js';
import files from './file.routes.js';
import payments from './payment.routes.js';
import docs from './docs.routes.js';

const router = Router();

router.use('/auth', auth);
router.use('/users', user);
router.use('/files', files);
router.use('/payments', payments);
router.use('/docs', docs);

export default router;
