import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';

const onlineUsers = new Map();

export const socketHandler = (io, socket) => {
  socket.on('join', async (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.userId = userId;
    await User.findByIdAndUpdate(userId, { isOnline: true });
    io.emit('presence:update', { userId, isOnline: true });
  });

  socket.on('conversation:join', (conversationId) => {
    socket.join(conversationId);
  });

  socket.on('message:send', async (payload) => {
    const message = await Message.create(payload);
    await Conversation.findByIdAndUpdate(payload.conversation, { lastMessage: message._id });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name email')
      .populate('receiver', 'name email');

    io.to(payload.conversation).emit('message:new', populated);

    const recipientSocket = onlineUsers.get(payload.receiver);
    if (recipientSocket) {
      io.to(recipientSocket).emit('message:delivered', { messageId: message._id });
      await Message.findByIdAndUpdate(message._id, { status: 'delivered' });
      io.to(payload.conversation).emit('message:status', { messageId: message._id, status: 'delivered' });
    }
  });

  socket.on('message:seen', async ({ messageId, conversationId }) => {
    await Message.findByIdAndUpdate(messageId, { status: 'seen' });
    io.to(conversationId).emit('message:status', { messageId, status: 'seen' });
  });

  socket.on('typing:start', ({ conversationId, userId }) => {
    socket.to(conversationId).emit('typing:update', { userId, isTyping: true });
  });

  socket.on('typing:stop', ({ conversationId, userId }) => {
    socket.to(conversationId).emit('typing:update', { userId, isTyping: false });
  });

  socket.on('message:react', async ({ messageId, userId, emoji, conversationId }) => {
    const message = await Message.findById(messageId);
    const existing = message.reactions.find((reaction) => String(reaction.user) === userId);
    if (existing) {
      existing.emoji = emoji;
    } else {
      message.reactions.push({ user: userId, emoji });
    }
    await message.save();
    io.to(conversationId).emit('message:reaction', { messageId, reactions: message.reactions });
  });

  socket.on('disconnect', async () => {
    if (!socket.userId) return;
    onlineUsers.delete(socket.userId);
    await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastSeen: new Date() });
    io.emit('presence:update', { userId: socket.userId, isOnline: false, lastSeen: new Date() });
  });
};
