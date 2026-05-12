import { Loader2, Sparkle, Sparkles } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import api from "../configs/api";

const ProfessionalSummaryForm = ({ data, onChange, setResumeData }) => {
  const { token } = useSelector((state) => state.auth);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSummary = async () => {
    try {
      if (!data || data.trim() === "") {
        toast.error("Please write a professional summary first");
        return;
      }

      setIsGenerating(true);
      console.log("Sending professional summary enhancement request...");
      const prompt = `enhance my professional summary "${data}"`;
      console.log("Prompt:", prompt);
      console.log("Token:", token);

      const response = await api.post(
        "/api/ai/enhance-pro-sum",
        { userContent: prompt },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      console.log("AI Response:", response.data);
      setResumeData((prev) => ({
        ...prev,
        professional_summary: response.data.enhaceContent,
      }));
      toast.success("Professional summary enhanced!");
    } catch (error) {
      console.error("Error enhancing summary:", error);
      console.error("Response status:", error?.response?.status);
      console.error("Response data:", error?.response?.data);
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            Professional Summary
          </h3>
          <p className="text-sm text-gray-500">Add summary for your resume</p>
        </div>
        <button
          disabled={isGenerating}
          onClick={generateSummary}
          className="flex items-center gap-2 py-1 px-3 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors disabled:opacity-50"
        >
          {isGenerating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {isGenerating ? "Enhancing..." : "  AI Enhance"}
        </button>
      </div>
      <div className="mt-6">
        <textarea
          placeholder="write a compelling professional summary that highlights your key strenghts and career objective..."
          rows={7}
          value={data || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full p-3 px-4 mt-2 border text-sm border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
          name=""
          id=""
        />
        <p className="text-sm text-gray-500 max-w-4/5 mx-auto text-center">
          Tip: keep it concise(3-4sentence) and focus on your most relevant
          achievement and skills.{" "}
        </p>
      </div>
    </div>
  );
};

export default ProfessionalSummaryForm;
