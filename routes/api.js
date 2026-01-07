'use strict';
const mongoose = require('mongoose');
const { Thread } = require('../models'); // Assume you have a Mongoose model

module.exports = function (app) {

  app.route('/api/threads/:board')
    .post(async (req, res) => {
      const { text, delete_password } = req.body;
      const board = req.params.board;
      const newThread = await Thread.create({
        board,
        text,
        delete_password,
        replies: [],
        created_on: new Date(),
        bumped_on: new Date(),
        reported: false
      });
      res.json(newThread);
    })
    .get(async (req, res) => {
      const board = req.params.board;
      const threads = await Thread.find({ board })
        .sort({ bumped_on: -1 })
        .limit(10)
        .lean();

      threads.forEach(thread => {
        thread.replycount = thread.replies.length;
        thread.replies = thread.replies
          .sort((a, b) => b.created_on - a.created_on)
          .slice(0, 3)
          .map(r => ({ _id: r._id, text: r.text, created_on: r.created_on }));
        delete thread.delete_password;
        delete thread.reported;
      });
      res.json(threads);
    })
    .put(async (req, res) => {
      await Thread.findByIdAndUpdate(req.body.thread_id, { reported: true });
      res.send('reported');
    })
    .delete(async (req, res) => {
      const thread = await Thread.findById(req.body.thread_id);
      if (thread.delete_password === req.body.delete_password) {
        await Thread.findByIdAndDelete(req.body.thread_id);
        res.send('success');
      } else {
        res.send('incorrect password');
      }
    });

  app.route('/api/replies/:board')
    .post(async (req, res) => {
      const { thread_id, text, delete_password } = req.body;
      const reply = { _id: new mongoose.Types.ObjectId(), text, delete_password, created_on: new Date(), reported: false };
      await Thread.findByIdAndUpdate(thread_id, {
        $push: { replies: reply },
        bumped_on: new Date()
      });
      res.json(reply);
    })
    .get(async (req, res) => {
      const thread = await Thread.findById(req.query.thread_id).lean();
      thread.replies.forEach(r => {
        delete r.delete_password;
        delete r.reported;
      });
      delete thread.delete_password;
      delete thread.reported;
      res.json(thread);
    })
    .delete(async (req, res) => {
      const thread = await Thread.findById(req.body.thread_id);
      const reply = thread.replies.id(req.body.reply_id);
      if (reply.delete_password === req.body.delete_password) {
        reply.text = '[deleted]';
        await thread.save();
        res.send('success');
      } else {
        res.send('incorrect password');
      }
    })
    .put(async (req, res) => {
      const thread = await Thread.findById(req.body.thread_id);
      const reply = thread.replies.id(req.body.reply_id);
      reply.reported = true;
      await thread.save();
      res.send('reported');
    });
};