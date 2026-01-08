"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Sparkles, AlertTriangle, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function InsightsPage() {
    const [loading, setLoading] = useState(false);
    const [insight, setInsight] = useState<string | null>(null);

    const generateInsight = () => {
        setLoading(true);
        setInsight(null);
        // Simulate AI delay
        setTimeout(() => {
            setInsight("Based on current velocity, the 'Database Migration' task is at risk of slipping. However, team efficiency is up 14% compared to last sprint. Recommendation: Allocate one more developer to the backend team for 2 days.");
            setLoading(false);
        }, 2000);
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="flex items-center space-x-4">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                    <Bot className="h-8 w-8" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">AI Project Insights</h2>
                    <p className="text-muted-foreground">Get intelligent analysis and predictions for your project.</p>
                </div>
            </div>

            <Card className="bg-glass-100 border-white/10 backdrop-blur-3xl">
                <CardContent className="p-8 flex flex-col items-center justify-center min-h-[300px] text-center space-y-6">
                    {!insight && !loading && (
                        <div className="space-y-4">
                            <Sparkles className="h-16 w-16 mx-auto text-yellow-400 opacity-50" />
                            <div className="space-y-2">
                                <h3 className="text-xl font-semibold">Ready to Analyze</h3>
                                <p className="text-muted-foreground max-w-md mx-auto">
                                    AgileFlow AI needs to process your current sprint data, velocity, and completion rates.
                                </p>
                            </div>
                            <Button onClick={generateInsight} size="lg" className="mt-4 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity">
                                Generate Analysis
                            </Button>
                        </div>
                    )}

                    {loading && (
                        <div className="space-y-4">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                            <p className="animate-pulse text-muted-foreground">Analyzing patterns...</p>
                        </div>
                    )}

                    {insight && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full text-left"
                        >
                            <div className="grid gap-6 md:grid-cols-2 mb-8">
                                <Card className="bg-green-500/10 border-green-500/20">
                                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-green-500">Efficiency Boost</CardTitle>
                                        <TrendingUp className="h-4 w-4 ml-auto text-green-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-green-500">+14%</div>
                                        <p className="text-xs text-green-600/80">Compared to last sprint</p>
                                    </CardContent>
                                </Card>
                                <Card className="bg-red-500/10 border-red-500/20">
                                    <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium text-red-500">Risk Detected</CardTitle>
                                        <AlertTriangle className="h-4 w-4 ml-auto text-red-500" />
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-2xl font-bold text-red-500">1 Task</div>
                                        <p className="text-xs text-red-500/80">At risk of slipping</p>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="p-6 rounded-lg bg-white/5 border border-white/10">
                                <h4 className="font-semibold mb-2 flex items-center text-primary">
                                    <Bot className="h-4 w-4 mr-2" />
                                    AI Recommendation
                                </h4>
                                <p className="leading-relaxed">{insight}</p>
                            </div>

                            <div className="mt-8 flex justify-center">
                                <Button onClick={generateInsight} variant="outline" className="mr-4">Refresh Data</Button>
                            </div>
                        </motion.div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
