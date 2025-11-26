"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient, type CreateProjectDto, type User } from "@/lib/api";

export default function NewProjectPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [techStackInput, setTechStackInput] = useState("");
    const [techStack, setTechStack] = useState<string[]>([]);

    const [formData, setFormData] = useState<CreateProjectDto>({
        title: "",
        description: "",
        thumbnailUrl: "",
        githubUrl: "",
        demoUrl: "",
        techStack: [],
    });

    useEffect(() => {
        // Check if user is authenticated
        const checkAuth = async () => {
            try {
                const user = await apiClient.getCurrentUser();
                setCurrentUser(user);
            } catch {
                // User not authenticated, redirect to posts
                router.push("/posts");
            }
        };
        checkAuth();
    }, [router]);

    const handleAddTech = () => {
        const tech = techStackInput.trim();
        if (tech && !techStack.includes(tech)) {
            const newTechStack = [...techStack, tech];
            setTechStack(newTechStack);
            setTechStackInput("");
            setFormData({ ...formData, techStack: newTechStack });
        }
    };

    const handleRemoveTech = (tech: string) => {
        const newTechStack = techStack.filter((t) => t !== tech);
        setTechStack(newTechStack);
        setFormData({ ...formData, techStack: newTechStack });
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTech();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const projectData: CreateProjectDto = {
                ...formData,
                thumbnailUrl: formData.thumbnailUrl || undefined,
                githubUrl: formData.githubUrl || undefined,
                demoUrl: formData.demoUrl || undefined,
                techStack: techStack.length > 0 ? techStack : undefined,
            };

            await apiClient.createProject(projectData);
            router.push("/posts");
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setError(errorMessage || "Failed to create project. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!currentUser) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background py-8 px-4">
            <div className="max-w-3xl mx-auto">
                <Card className="shadow-xl border-2">
                    <CardHeader className="space-y-1 pb-6">
                        <CardTitle className="text-3xl font-bold">Create New Project</CardTitle>
                        <CardDescription>
                            Share your amazing project with the DevHub community
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Project Title <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    type="text"
                                    placeholder="E-Commerce Platform"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    required
                                    disabled={isLoading}
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Description <span className="text-destructive">*</span>
                                </Label>
                                <Textarea
                                    id="description"
                                    placeholder="A modern e-commerce platform built with React, Node.js, and PostgreSQL..."
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    required
                                    disabled={isLoading}
                                    rows={6}
                                />
                            </div>

                            {/* Tech Stack */}
                            <div className="space-y-2">
                                <Label htmlFor="techStack">Tech Stack</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="techStack"
                                        type="text"
                                        placeholder="React, Node.js, PostgreSQL..."
                                        value={techStackInput}
                                        onChange={(e) => setTechStackInput(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        disabled={isLoading}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleAddTech}
                                        disabled={isLoading || !techStackInput.trim()}
                                    >
                                        Add
                                    </Button>
                                </div>
                                {techStack.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {techStack.map((tech) => (
                                            <span
                                                key={tech}
                                                className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                                            >
                                                {tech}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTech(tech)}
                                                    className="hover:text-destructive transition-colors"
                                                    disabled={isLoading}
                                                >
                                                    <svg
                                                        className="h-3 w-3"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M6 18L18 6M6 6l12 12"
                                                        />
                                                    </svg>
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* URLs */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="githubUrl">GitHub URL</Label>
                                    <Input
                                        id="githubUrl"
                                        type="url"
                                        placeholder="https://github.com/user/repo"
                                        value={formData.githubUrl || ""}
                                        onChange={(e) =>
                                            setFormData({ ...formData, githubUrl: e.target.value })
                                        }
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="demoUrl">Demo URL</Label>
                                    <Input
                                        id="demoUrl"
                                        type="url"
                                        placeholder="https://demo.example.com"
                                        value={formData.demoUrl || ""}
                                        onChange={(e) =>
                                            setFormData({ ...formData, demoUrl: e.target.value })
                                        }
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                                    <Input
                                        id="thumbnailUrl"
                                        type="url"
                                        placeholder="https://images.unsplash.com/..."
                                        value={formData.thumbnailUrl || ""}
                                        onChange={(e) =>
                                            setFormData({ ...formData, thumbnailUrl: e.target.value })
                                        }
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => router.back()}
                                    disabled={isLoading}
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isLoading || !formData.title || !formData.description}
                                    className="flex-1"
                                >
                                    {isLoading ? "Creating..." : "Create Project"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

