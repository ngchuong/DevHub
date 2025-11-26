"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient, type UpdateProjectDto, type Project, type User } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function EditProjectPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const projectId = params.id as string;

    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingProject, setIsLoadingProject] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [techStackInput, setTechStackInput] = useState("");
    const [techStack, setTechStack] = useState<string[]>([]);

    const [formData, setFormData] = useState<UpdateProjectDto>({
        title: "",
        description: "",
        thumbnailUrl: "",
        githubUrl: "",
        demoUrl: "",
        techStack: [],
    });

    useEffect(() => {
        // Check if user is authenticated and load project
        const loadProject = async () => {
            try {
                setIsLoadingProject(true);
                setError(null);

                // Check authentication
                try {
                    const user = await apiClient.getCurrentUser();
                    setCurrentUser(user);
                } catch {
                    // Not authenticated, redirect to posts page
                    router.push("/posts");
                    return;
                }

                // Load project
                try {
                    const project = await apiClient.getMyProject(projectId);
                    setFormData({
                        title: project.title,
                        description: project.description,
                        thumbnailUrl: project.thumbnailUrl || "",
                        githubUrl: project.githubUrl || "",
                        demoUrl: project.demoUrl || "",
                        techStack: project.techStack || [],
                    });
                    setTechStack(project.techStack || []);
                } catch (err) {
                    const errorMessage = err instanceof Error ? err.message : String(err);
                    if (errorMessage.includes("401") || errorMessage.includes("Unauthorized")) {
                        // Not authorized, redirect to posts
                        router.push("/posts");
                    } else if (errorMessage.includes("404") || errorMessage.includes("Not Found")) {
                        setError("Project not found");
                    } else {
                        setError(errorMessage || "Failed to load project");
                    }
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : String(err);
                setError(errorMessage || "Failed to load project");
            } finally {
                setIsLoadingProject(false);
            }
        };
        loadProject();

    }, [projectId, router]);

    // Listen for auth changes and redirect if logged out
    useEffect(() => {
        const checkAuth = async () => {
            if (!currentUser && !isLoadingProject) {
                try {
                    await apiClient.getCurrentUser();
                } catch {
                    // User logged out, redirect to posts
                    router.push("/posts");
                }
            }
        };

        // Check auth periodically (every 2 seconds) when on this page
        const interval = setInterval(checkAuth, 2000);
        return () => clearInterval(interval);
    }, [currentUser, isLoadingProject, router]);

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
            const updateData: UpdateProjectDto = {
                title: formData.title || undefined,
                description: formData.description || undefined,
                thumbnailUrl: formData.thumbnailUrl || undefined,
                githubUrl: formData.githubUrl || undefined,
                demoUrl: formData.demoUrl || undefined,
                techStack: techStack.length > 0 ? techStack : undefined,
            };

            await apiClient.updateProject(projectId, updateData);
            toast({
                variant: "success",
                title: "Project updated",
                description: "Your project has been updated successfully.",
            });
            router.push(`/projects/${projectId}`);
        } catch (err: any) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setError(errorMessage || "Failed to update project. Please try again.");
            toast({
                variant: "failed",
                title: "Failed to update project",
                description: errorMessage || "An error occurred while updating the project.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoadingProject) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading project...</p>
                </div>
            </div>
        );
    }

    if (!currentUser) {
        return null; // Will redirect to login
    }

    if (error && !formData.title) {
        return (
            <div className="min-h-screen bg-background py-8 px-4">
                <div className="max-w-3xl mx-auto">
                    <Card className="shadow-xl border-2">
                        <CardContent className="p-8 text-center">
                            <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
                            <p className="text-muted-foreground mb-6">
                                {error || "The project you're looking for doesn't exist or you don't have permission to edit it."}
                            </p>
                            <div className="flex gap-4 justify-center">
                                <Button variant="outline" onClick={() => router.push("/projects")}>
                                    Back to My Projects
                                </Button>
                                <Button onClick={() => router.push("/projects/new")}>
                                    Create New Project
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background py-8 px-4">
            <div className="max-w-3xl mx-auto">
                <Card className="shadow-xl border-2">
                    <CardHeader className="space-y-1 pb-6">
                        <CardTitle className="text-3xl font-bold">Edit Project</CardTitle>
                        <CardDescription>
                            Update your project information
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
                                    onClick={() => router.push(`/projects/${projectId}`)}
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
                                    {isLoading ? "Updating..." : "Update Project"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

