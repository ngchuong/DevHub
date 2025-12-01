"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiClient, type Project, type User } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import Link from "next/link";

export default function ViewProjectPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const projectId = params.id as string;

    const [project, setProject] = useState<Project | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [projectId, router]);

    const loadData = async () => {
        try {
            setIsLoading(true);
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
                const projectData = await apiClient.getMyProject(projectId);
                setProject(projectData);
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
            setIsLoading(false);
        }
    };

    // Listen for auth changes and redirect if logged out
    useEffect(() => {
        const checkAuth = async () => {
            if (!currentUser && !isLoading) {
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
    }, [currentUser, isLoading, router]);

    if (isLoading) {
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

    if (error || !project) {
        return (
            <div className="min-h-screen bg-background py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <Card className="shadow-xl border-2">
                        <CardContent className="p-8 text-center">
                            <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
                            <p className="text-muted-foreground mb-6">{error || "The project you're looking for doesn't exist or you don't have permission to view it."}</p>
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
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <Button
                        variant="outline"
                        onClick={() => router.push("/projects")}
                        className="mb-4"
                    >
                        <svg
                            className="h-4 w-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                        Back to My Projects
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => router.push(`/projects/${projectId}/edit`)}
                        >
                            Edit Project
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => router.push(`/posts/${projectId}`)}
                        >
                            View Public Page
                        </Button>
                    </div>
                </div>

                <Card className="shadow-xl border-2 overflow-hidden">
                    {/* Thumbnail */}
                    {project.thumbnailUrl && (
                        <div className="relative w-full h-64 md:h-96 bg-muted">
                            <Image
                                src={project.thumbnailUrl}
                                alt={project.title}
                                fill
                                className="object-cover"
                                loading="lazy"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                                quality={85}
                            />
                        </div>
                    )}

                    <CardContent className="p-8">
                        {/* Title */}
                        <h1 className="text-4xl font-bold mb-4">{project.title}</h1>

                        {/* Description */}
                        <p className="text-muted-foreground text-lg mb-6 whitespace-pre-wrap">
                            {project.description}
                        </p>

                        {/* Tech Stack */}
                        {project.techStack && project.techStack.length > 0 && (
                            <div className="mb-6">
                                <h2 className="text-xl font-semibold mb-3">Tech Stack</h2>
                                <div className="flex flex-wrap gap-2">
                                    {project.techStack.map((tech, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-secondary text-secondary-foreground rounded-md text-sm"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Links */}
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold mb-3">Links</h2>
                            <div className="flex flex-wrap gap-4">
                                {project.githubUrl && (
                                    <a
                                        href={project.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                                    >
                                        <svg
                                            className="h-5 w-5"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                        GitHub Repository
                                    </a>
                                )}
                                {project.demoUrl && (
                                    <a
                                        href={project.demoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
                                    >
                                        <svg
                                            className="h-5 w-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                            />
                                        </svg>
                                        Live Demo
                                    </a>
                                )}
                                {!project.githubUrl && !project.demoUrl && (
                                    <p className="text-muted-foreground">No links available</p>
                                )}
                            </div>
                        </div>

                        {/* Project Info */}
                        <div className="border-t pt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                                <div>
                                    <span className="font-semibold">Created:</span>{" "}
                                    {new Date(project.createdAt).toLocaleString()}
                                </div>
                                {project.updatedAt !== project.createdAt && (
                                    <div>
                                        <span className="font-semibold">Last Updated:</span>{" "}
                                        {new Date(project.updatedAt).toLocaleString()}
                                    </div>
                                )}
                                {project._count && (
                                    <>
                                        <div>
                                            <span className="font-semibold">Comments:</span>{" "}
                                            {project._count.comments}
                                        </div>
                                        <div>
                                            <span className="font-semibold">Bookmarks:</span>{" "}
                                            {project._count.bookmarks}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

