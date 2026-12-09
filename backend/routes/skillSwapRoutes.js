
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  getOffers,
  createOffer,
  deleteOffer,
  requestMentorship,
  getMyRequests,
  getIncomingRequests,
  updateRequestStatus
} = require("../controllers/skillswapController");

router.use(authMiddleware);

router.get("/offers", getOffers);
router.post("/offers", createOffer);
router.delete("/offers/:id", deleteOffer);

router.post("/requests/:offerId", requestMentorship);
router.get("/requests/my", getMyRequests);
router.get("/requests/incoming", getIncomingRequests);
router.patch("/requests/:id/status", updateRequestStatus);

module.exports = router;

