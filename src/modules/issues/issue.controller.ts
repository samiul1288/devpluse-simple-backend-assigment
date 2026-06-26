import type { Request, Response } from "express";
import { issueService } from "./issue.service";
import { sendResponse } from "../../utils/sendResponse";

const createIssue = async (req: Request, res: Response) => {
  try {
    console.log("BODY =>", req.body);
    console.log("USER =>", (req as any).user);
    const user = (req as any).user;

    const result = await issueService.createIssueIntoDb({
      ...req.body,
      reporter_id: user.id,
    });

      sendResponse(res, result, "Issue created succesfully", 201);
  } catch (error: any) {
     console.log("CREATE ISSUE ERROR =>", error);
    res.status(500).json({
      success: false,
      message: error?.message || "Internal Server Error",
    });
  }
};
const getAllIssues = async (req: Request, res: Response) => {
  try {
    const result = await issueService.getAllIssuesFromDb(req.query);

  
sendResponse(
  res,
  result,
  "Issues retrieved successfully"
);
;
  } catch (error: any) {
    console.log("GET ALL ISSUES ERROR =>", error);

    
res.status(500).json({
  success: false,
  message: error?.message || "Internal Server Error",
});
    
  }
};

const getSingleIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    const result = await issueService.getSingleIssueFromDb(id);

     sendResponse(res, result, "");
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};
const updateIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = (req as any).user;

    const result = await issueService.updateIssueInDb(id, user, req.body);

     sendResponse(res, result, "Issue updated successfully");
  } catch (error: any) {
    console.log("UPDATE ISSUE ERROR =>", error);

    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};
const deleteIssue = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = (req as any).user;

    const result = await issueService.deleteIssueFromDb(id, user);

     sendResponse(res, null, "Issue deleted successfully",200);
  } catch (error: any) {
    console.log("DELETE ISSUE ERROR =>", error);

    res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal Server Error",
    });
  }
};

export const issueController = {
  createIssue,
  getAllIssues,
  getSingleIssue,
  updateIssue,
  deleteIssue,
};
