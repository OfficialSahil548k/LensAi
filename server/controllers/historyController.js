const EditingHistory = require("../models/EditingHistory");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    EditingHistory.find({ userId: req.userId })
      .populate("imageId", "originalName format width height secureUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    EditingHistory.countDocuments({ userId: req.userId }),
  ]);

  res.status(200).json({
    success: true,
    history: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const getHistoryByOperationId = asyncHandler(async (req, res) => {
  const record = await EditingHistory.findOne({
    operationId: req.params.operationId,
  }).populate("imageId", "originalName format width height secureUrl");

  if (!record) {
    throw new ApiError(404, "Editing history record not found.", "NOT_FOUND");
  }

  if (!record.userId.equals(req.userId)) {
    throw new ApiError(403, "You do not have permission to access this record.", "FORBIDDEN");
  }

  res.status(200).json({
    success: true,
    history: record,
  });
});

module.exports = {
  getHistory,
  getHistoryByOperationId,
};
