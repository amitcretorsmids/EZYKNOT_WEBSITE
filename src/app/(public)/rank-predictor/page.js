"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, Building2, MapPin, TrendingUp, Filter } from "lucide-react";
import { fetchPublishedExaminations } from "@/services/publicService";
import { getAuthBearerToken } from "@/lib/firebase/auth";
import { ADMISSION_POSSIBILITY } from "@/constants/enums";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Badge from "@/components/common/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";

const PAGE_SIZE = 10;

export default function RankPredictorPage() {
  const [exams, setExams] = useState([]);
  const [loadingExams, setLoadingExams] = useState(true);

  const [examinationId, setExaminationId] = useState("");
  const [examinationYear, setExaminationYear] = useState("");
  const [rank, setRank] = useState("");
  const [score, setScore] = useState("");
  const [category, setCategory] = useState("General");
  const [gender, setGender] = useState("");
  const [state, setState] = useState("");
  const [domicile, setDomicile] = useState("");

  const [predicting, setPredicting] = useState(false);
  const [response, setResponse] = useState(null);
  const [possibilityFilter, setPossibilityFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [collegeFilter, setCollegeFilter] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("college") || "";
  });

  useEffect(() => {
    let active = true;
    fetchPublishedExaminations()
      .then((list) => {
        if (!active) return;
        setExams(list);
        if (list.length > 0) {
          setExaminationId(list[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingExams(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedExam = useMemo(
    () => exams.find((e) => e.id === examinationId) || null,
    [exams, examinationId]
  );

  const examYears = selectedExam?.configuration?.years || [2025, 2024, 2023];
  const examCategories = selectedExam?.configuration?.categories || [
    "General",
    "EWS",
    "OBC-NCL",
    "SC",
    "ST",
  ];
  const showGender = selectedExam?.configuration?.supportsGender !== false;
  const showScore = selectedExam?.configuration?.supportsScore !== false;
  const showState = selectedExam?.configuration?.supportsState !== false;

  const handlePredict = async (e) => {
    e.preventDefault();
    if (!examinationId) {
      toast.error("Please select an examination.");
      return;
    }
    setPredicting(true);
    try {
      const token = await getAuthBearerToken().catch(() => null);
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("/api/rank-predictor/predict", {
        method: "POST",
        headers,
        body: JSON.stringify({
          examinationId,
          examinationYear: examinationYear || undefined,
          rank: Number(rank),
          score: score ? Number(score) : undefined,
          category,
          gender,
          state,
          domicile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prediction failed.");
      setResponse(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPredicting(false);
    }
  };

  const displayedPredictions = useMemo(() => {
    let list = response?.predictions || [];
    if (possibilityFilter) {
      list = list.filter((p) => p.admissionPossibility === possibilityFilter);
    }
    if (collegeFilter.trim()) {
      const q = collegeFilter.trim().toLowerCase();
      list = list.filter((p) => p.collegeName?.toLowerCase().includes(q));
    }
    return list;
  }, [response, possibilityFilter, collegeFilter]);

  const getPossibilityBadge = (possibility) => {
    if (possibility === ADMISSION_POSSIBILITY.HIGH) return "success";
    if (possibility === ADMISSION_POSSIBILITY.MODERATE) return "warning";
    return "neutral";
  };

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="max-w-3xl space-y-2">
        <Badge variant="neutral">EzyKnot Admission Estimator</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight">Rank & College Predictor</h1>
        <p className="text-[var(--text-secondary)]">
          Enter your examination details to discover suitable colleges and branches based on
          admin-managed historical cutoff datasets.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Input Form */}
        <Card className="lg:col-span-4 h-fit shadow-[var(--shadow-md)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              <span>Examination Details</span>
            </CardTitle>
            <CardDescription>
              Fields adapt dynamically to the selected examination rules.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="College Filter (Optional)"
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              placeholder="e.g. IIT Bombay, NIT Trichy..."
            />
            {loadingExams ? (
              <p className="text-sm text-[var(--text-muted)]">Loading examinations...</p>
            ) : exams.length === 0 ? (
              <EmptyState
                title="No examinations configured"
                description="Admins must publish at least one examination and its historical cutoff records in the Admin Panel."
              />
            ) : (
              <form onSubmit={handlePredict} className="space-y-4">
                <Select
                  label="Examination Name"
                  required
                  value={examinationId}
                  onChange={(e) => setExaminationId(e.target.value)}
                  options={exams.map((ex) => ({ value: ex.id, label: ex.name }))}
                  placeholder=""
                />

                <Select
                  label="Cutoff Reference Year"
                  value={examinationYear}
                  onChange={(e) => setExaminationYear(e.target.value)}
                  placeholder="All Available Years"
                  options={examYears.map((y) => ({ value: String(y), label: String(y) }))}
                />

                <Input
                  label="Your Rank"
                  type="number"
                  min={1}
                  placeholder="e.g. 18500"
                  required
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                />

                {showScore && (
                  <Input
                    label="Score / Percentile (Optional)"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 96.4"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                  />
                )}

                <Select
                  label="Category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={examCategories}
                  placeholder=""
                />

                {showGender && (
                  <Select
                    label="Gender Quota"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    placeholder="Gender-Neutral / Any"
                    options={["Male", "Female", "Other"]}
                  />
                )}

                {showState && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Preferred State"
                      placeholder="e.g. Bihar"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                    />
                    <Input
                      label="Home Domicile"
                      placeholder="e.g. Bihar"
                      value={domicile}
                      onChange={(e) => setDomicile(e.target.value)}
                    />
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" loading={predicting}>
                  Predict Colleges
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-8 space-y-5">
          {!response ? (
            <EmptyState
              icon={Building2}
              title={
                collegeFilter
                  ? `Enter your rank to check ${collegeFilter}`
                  : "Enter your rank to view college estimates"
              }
              description={
                collegeFilter
                  ? `Your results will be filtered for "${collegeFilter}" using historical cutoff data.`
                  : "Results distinguish historical closing ranks from estimated admission possibilities."
              }
            />
          ) : (
            <>
              <div className="rounded-[var(--radius-lg)] border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{response.disclaimer}</p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm font-semibold">
                  Found {displayedPredictions.length} matching college options for{" "}
                  <span className="underline">{response.examination?.name}</span>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                  <Input
                    value={collegeFilter}
                    onChange={(e) => setCollegeFilter(e.target.value)}
                    placeholder="Filter by college..."
                    wrapperClassName="w-48"
                  />
                  <Select
                    value={possibilityFilter}
                    onChange={(e) => setPossibilityFilter(e.target.value)}
                    placeholder="All Chances"
                    options={[
                      ADMISSION_POSSIBILITY.HIGH,
                      ADMISSION_POSSIBILITY.MODERATE,
                      ADMISSION_POSSIBILITY.LOW,
                    ]}
                    wrapperClassName="w-44"
                  />
                </div>
              </div>

              {displayedPredictions.length === 0 ? (
                <EmptyState
                  title="No colleges matched this rank & filter combination"
                  description="Try broadening your state/gender filters or checking another reference year."
                />
              ) : (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {displayedPredictions
                      .slice(
                        (Math.min(currentPage, Math.max(1, Math.ceil(displayedPredictions.length / PAGE_SIZE))) - 1) *
                          PAGE_SIZE,
                        Math.min(currentPage, Math.max(1, Math.ceil(displayedPredictions.length / PAGE_SIZE))) *
                          PAGE_SIZE
                      )
                      .map((item) => (
                    <Card key={item.id} className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h3 className="text-base font-bold text-[var(--text-primary)]">
                            {item.collegeName}
                          </h3>
                          <p className="text-sm font-medium text-[var(--text-secondary)]">
                            {item.courseName}
                          </p>
                          <p className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                            <MapPin className="h-3.5 w-3.5" />
                            {item.collegeLocation} • {item.quota} • {item.category} ({item.examinationYear})
                          </p>
                        </div>
                        <Badge variant={getPossibilityBadge(item.admissionPossibility)}>
                          {item.admissionPossibility}
                        </Badge>
                      </div>

                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-[var(--border-default)] pt-3 text-xs">
                        <div>
                          <span className="text-[var(--text-muted)]">Historical Opening Rank:</span>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {item.openingRank || "—"}
                          </p>
                        </div>
                        <div>
                          <span className="text-[var(--text-muted)]">Historical Closing Rank:</span>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {item.closingRank}
                          </p>
                        </div>
                        <div>
                          <span className="text-[var(--text-muted)]">Estimate Type:</span>
                          <p className="font-semibold text-[var(--text-primary)]">
                            Historical Cutoff Model
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))}
                  </div>
                  <Pagination
                    currentPage={currentPage}
                    totalItems={displayedPredictions.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setCurrentPage}
                    itemLabel="results"
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
