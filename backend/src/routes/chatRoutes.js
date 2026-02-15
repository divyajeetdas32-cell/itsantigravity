import { Router } from 'express';
import { getMessages, getOrCreateConversation, listUsers } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/users', listUsers);
router.get('/conversation/:targetUserId', getOrCreateConversation);
router.get('/messages/:conversationId', getMessages);

export default router;
