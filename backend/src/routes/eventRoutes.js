const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', eventController.getAllUpcoming);
router.get('/search', eventController.search);
router.post('/', adminOnly, eventController.create);
router.put('/:id', adminOnly, eventController.update);
router.delete('/:id', adminOnly, eventController.remove);

router.post('/:id/book', bookingController.book);
router.post('/:id/add-seats', adminOnly, bookingController.addSeats);

module.exports = router;
