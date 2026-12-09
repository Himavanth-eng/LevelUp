
const SkillOffer = require("../models/SkillOffer");
const SkillExchange = require("../models/SkillExchange");
const Student = require("../models/Student");

const CREDIT_REWARD = 10;

// Get available skill offers from the student's college
exports.getOffers = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);

    if (!student?.college) {
      return res.status(400).json({
        message: "You must belong to a college to use SkillSwap"
      });
    }

    const offers = await SkillOffer.find({
      college: student.college,
      isActive: true
    })
      .populate("student", "name department semester level")
      .sort({ createdAt: -1 });

    const offersWithOwnership = offers.map((offer) => ({
      ...offer.toObject(),
      isOwner: String(offer.student?._id) === String(req.user.id)
    }));

    res.json({ offers: offersWithOwnership });
  } catch (error) {
    res.status(500).json({ message: "Failed to load skill offers" });
  }
};

// Create a skill offer
exports.createOffer = async (req, res) => {
  try {
    const { skill, category, description, mode } = req.body;
    const student = await Student.findById(req.user.id);

    if (!student?.college) {
      return res.status(400).json({ message: "College not found" });
    }

    if (!skill?.trim() || !description?.trim()) {
      return res.status(400).json({
        message: "Skill and description are required"
      });
    }

    const offer = await SkillOffer.create({
      student: student._id,
      college: student.college,
      skill: skill.trim(),
      category,
      description: description.trim(),
      mode
    });

    res.status(201).json({ offer });
  } catch (error) {
    res.status(500).json({ message: "Failed to create offer" });
  }
};

// Delete own offer
exports.deleteOffer = async (req, res) => {
  try {
    const offer = await SkillOffer.findById(req.params.id);

    if (!offer) {
      return res.status(404).json({ message: "Offer not found" });
    }

    if (String(offer.student) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    offer.isActive = false;
    await offer.save();

    res.json({ message: "Skill offer removed" });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove offer" });
  }
};

// Request mentorship
exports.requestMentorship = async (req, res) => {
  try {
    const { message } = req.body;
    const offer = await SkillOffer.findById(req.params.offerId);

    if (!offer || !offer.isActive) {
      return res.status(404).json({ message: "Offer unavailable" });
    }
    const learner = await Student.findById(req.user.id);

    if (!learner || String(learner.college) !== String(offer.college)) {
      return res.status(403).json({
        message: "SkillSwap is limited to your college"
      });
    }
    if (String(offer.student) === String(req.user.id)) {
      return res.status(400).json({
        message: "You cannot request mentorship from your own offer"
      });
    }

    // Prevent duplicate active requests for the same offer
    const existing = await SkillExchange.findOne({
      offer: offer._id,
      learner: req.user.id,
      status: { $in: ["pending", "accepted"] }
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have an active request for this offer"
      });
    }

    const exchange = await SkillExchange.create({
      offer: offer._id,
      mentor: offer.student,
      learner: req.user.id,
      message: message || ""
    });

    res.status(201).json({
      message: "Mentorship request sent",
      exchange
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to send request" });
  }
};

// Get requests sent by me
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await SkillExchange.find({ learner: req.user.id })
      .populate("mentor", "name department level")
      .populate("offer", "skill category mode")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: "Failed to load your requests" });
  }
};

// Get requests received by me
exports.getIncomingRequests = async (req, res) =>  {
  try {
    const requests = await SkillExchange.find({ mentor: req.user.id })
      .populate("learner", "name department level")
      .populate("offer", "skill category mode")
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ message: "Failed to load incoming requests" });
  }
};

// Update request status
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["accepted", "rejected", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const exchange = await SkillExchange.findById(req.params.id);

    if (!exchange) {
      return res.status(404).json({ message: "Request not found" });
    }

    const isMentor = String(exchange.mentor) === String(req.user.id);
    const isLearner = String(exchange.learner) === String(req.user.id);

    if (!isMentor && !isLearner) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Only the mentor can accept or reject
    if ((status === "accepted" || status === "rejected") && !isMentor) {
      return res.status(403).json({
        message: "Only the mentor can accept or reject requests"
      });
    }

    // Only accepted sessions can be completed
    if (status === "completed" && exchange.status !== "accepted") {
      return res.status(400).json({
        message: "Only accepted sessions can be completed"
      });
    }

    // Only active sessions can be cancelled
    if (
      status === "cancelled" &&
      !["pending", "accepted"].includes(exchange.status)
    ) {
      return res.status(400).json({
        message: "This request can no longer be cancelled"
      });
    }

    // Don't allow arbitrary status changes
    if (
      ["rejected", "completed", "cancelled"].includes(exchange.status)
    ) {
      return res.status(400).json({
        message: "This request is already closed"
      });
    }

    if (status === "completed") {
      exchange.status = "completed";
      exchange.completedAt = new Date();

      if (exchange.creditsAwarded === 0) {
        const mentor = await Student.findById(exchange.mentor);

        if (mentor) {
          mentor.skillCredits += CREDIT_REWARD;
          await mentor.save();
          exchange.creditsAwarded = CREDIT_REWARD;
        }
      }
    } else {
      exchange.status = status;
    }

    await exchange.save();

    res.json({
      message: "Request updated",
      exchange,
      creditsAwarded: exchange.creditsAwarded
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update request" });
  }
};

