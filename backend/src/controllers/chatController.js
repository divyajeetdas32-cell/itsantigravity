import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

export const listUsers = async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } }).select('name email avatar isOnline lastSeen');
  res.json(users);
};

export const getOrCreateConversation = async (req, res) => {
  const { targetUserId } = req.params;
  let convo = await Conversation.findOne({ participants: { $all: [req.user._id, targetUserId] } });
  if (!convo) convo = await Conversation.create({ participants: [req.user._id, targetUserId] });
  res.json(convo);
};

export const getMessages = async (req, res) => {
  const { conversationId } = req.params;
  const q = req.query.q;
  const filter = { conversation: conversationId };
  if (q) filter.text = { $regex: q, $options: 'i' };

  const messages = await Message.find(filter)
    .populate('sender', 'name email')
    .populate('receiver', 'name email')
    .sort({ createdAt: 1 });

  res.json(messages);
};
