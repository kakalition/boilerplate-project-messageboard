const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
    let testThreadId;
    let testReplyId;

    suite('Post requests', function () {
        test('Creating a new thread', function (done) {
            chai.request(server)
                .post('/api/threads/test')
                .send({ text: 'test text', delete_password: 'pass' })
                .end((err, res) => {
                    assert.equal(res.status, 200);
                    testThreadId = res.body._id;
                    done();
                });
        });

        test('Creating a new reply', function (done) {
            chai.request(server)
                .post('/api/replies/test')
                .send({ thread_id: testThreadId, text: 'reply text', delete_password: 'pass' })
                .end((err, res) => {
                    assert.equal(res.status, 200);
                    testReplyId = res.body._id;
                    done();
                });
        });
    });

    suite('Get requests', function () {
        test('Viewing 10 recent threads', function (done) {
            chai.request(server)
                .get('/api/threads/test')
                .end((err, res) => {
                    assert.isArray(res.body);
                    assert.isAtMost(res.body.length, 10);
                    done();
                });
        });

        test('Viewing single thread with replies', function (done) {
            chai.request(server)
                .get(`/api/replies/test?thread_id=${testThreadId}`)
                .end((err, res) => {
                    assert.equal(res.body._id, testThreadId);
                    done();
                });
        });
    });

    suite('Put requests', function () {
        test('Reporting a thread', function (done) {
            chai.request(server)
                .put('/api/threads/test')
                .send({ thread_id: testThreadId })
                .end((err, res) => {
                    assert.equal(res.text, 'reported');
                    done();
                });
        });

        test('Reporting a reply', function (done) {
            chai.request(server)
                .put('/api/replies/test')
                .send({ thread_id: testThreadId, reply_id: testReplyId })
                .end((err, res) => {
                    assert.equal(res.text, 'reported');
                    done();
                });
        });
    });

    suite('Delete requests', function () {
        test('Deleting a reply with incorrect password', function (done) {
            chai.request(server)
                .delete('/api/replies/test')
                .send({ thread_id: testThreadId, reply_id: testReplyId, delete_password: 'wrong' })
                .end((err, res) => {
                    assert.equal(res.text, 'incorrect password');
                    done();
                });
        });

        test('Deleting a reply with correct password', function (done) {
            chai.request(server)
                .delete('/api/replies/test')
                .send({ thread_id: testThreadId, reply_id: testReplyId, delete_password: 'pass' })
                .end((err, res) => {
                    assert.equal(res.text, 'success');
                    done();
                });
        });

        test('Deleting a thread with incorrect password', function (done) {
            chai.request(server)
                .delete('/api/threads/test')
                .send({ thread_id: testThreadId, delete_password: 'wrong' })
                .end((err, res) => {
                    assert.equal(res.text, 'incorrect password');
                    done();
                });
        });

        test('Deleting a thread with correct password', function (done) {
            chai.request(server)
                .delete('/api/threads/test')
                .send({ thread_id: testThreadId, delete_password: 'pass' })
                .end((err, res) => {
                    assert.equal(res.text, 'success');
                    done();
                });
        });
    });
});