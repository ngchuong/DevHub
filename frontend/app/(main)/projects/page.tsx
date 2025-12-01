"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient, type Project, type User, type PaginationMeta } from "@/lib/api";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import Link from "next/link";

export default function MyProjectsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const searchParamsString = searchParams.toString();
    const pageValue = Number(searchParams.get("page"));
    const currentPage =
        Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
    const ITEMS_PER_PAGE = 20;
    const [projects, setProjects] = useState<Project[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const { toast } = useToast();
    const { confirm, ConfirmDialogComponent } = useConfirmDialog({
        variant: "warning",
        confirmVariant: "destructive",
        confirmText: "Delete",
        cancelText: "Cancel",
    });

    const updatePageInUrl = useCallback(
        (page: number) => {
            const params = new URLSearchParams(searchParamsString);
            if (page <= 1) {
                params.delete("page");
            } else {
                params.set("page", page.toString());
            }
            const queryString = params.toString();
            router.push(queryString ? `/projects?${queryString}` : "/projects", {
                scroll: true,
            });
        },
        [router, searchParamsString]
    );

    const loadData = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            // Check authentication first
            try {
                const user = await apiClient.getCurrentUser();
                setCurrentUser(user);

                // Load user's projects
                const response = await apiClient.getMyProjects({
                    currentPage,
                    itemsPerPage: ITEMS_PER_PAGE,
                });

                if (response.meta.totalPages > 0 && currentPage > response.meta.totalPages) {
                    updatePageInUrl(response.meta.totalPages);
                    return;
                }

                setProjects(response.data);
                setPagination(response.meta);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : String(err);
                if (errorMessage.includes("401") || errorMessage.includes("Unauthorized")) {
                    // User not authenticated, redirect to posts
                    router.push("/posts");
                } else {
                    setError(errorMessage || "Failed to load projects");
                }
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setError(errorMessage || "Failed to load projects");
            setPagination(null);
        } finally {
            setIsLoading(false);
        }
    }, [router, currentPage, updatePageInUrl]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleDelete = (projectId: string) => {
        const project = projects.find((p) => p.id === projectId);
        const projectTitle = project?.title || "this project";

        // Capture projectId in a const to ensure it's available in the closure
        const idToDelete = projectId;

        confirm(
            "Delete Project",
            async () => {
                try {
                    await apiClient.deleteProject(idToDelete);
                    // Show success toast
                    toast({
                        variant: "success",
                        title: "Project deleted",
                        description: `"${projectTitle}" has been deleted successfully.`,
                    });
                    // Reload projects after deletion
                    await loadData();
                } catch (err) {
                    const errorMessage = err instanceof Error ? err.message : String(err);
                    // Show error toast
                    toast({
                        variant: "failed",
                        title: "Failed to delete project",
                        description: errorMessage || "An error occurred while deleting the project.",
                    });
                    // Don't re-throw, let modal close even on error since user sees toast
                }
            },
            `Are you sure you want to delete "${projectTitle}"? This action cannot be undone.`
        );
    };

    const handlePageChange = (page: number) => {
        if (
            page === currentPage ||
            page < 1 ||
            (pagination && page > pagination.totalPages)
        ) {
            return;
        }
        updatePageInUrl(page);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading your projects...</p>
                </div>
            </div>
        );
    }

    if (!currentUser) {
        return null; // Will redirect to login
    }

    return (
        <div className="bg-background min-h-screen">
            {ConfirmDialogComponent}
            <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 xl:px-16 py-8">
                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">My Projects</h1>
                        <p className="text-muted-foreground">
                            Manage and view all your projects
                        </p>
                    </div>
                    <Button onClick={() => router.push("/projects/new")}>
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
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        New Project
                    </Button>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-4 bg-destructive/10 text-destructive rounded-md">
                        {error}
                    </div>
                )}

                {/* Projects List */}
                {projects.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground mb-4">
                            You haven&apos;t created any projects yet.
                        </p>
                        <Button onClick={() => router.push("/projects/new")}>
                            Create Your First Project
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {projects.map((project) => (
                            <Card
                                key={project.id}
                                className="overflow-hidden hover:shadow-md transition-shadow"
                            >
                                <div className="flex flex-col md:flex-row">
                                    {project.thumbnailUrl && (
                                        <div className="relative w-full md:w-64 h-48 md:h-auto bg-muted shrink-0">
                                            <Image
                                                src={project.thumbnailUrl}
                                                alt={project.title}
                                                fill
                                                className="object-cover"
                                                loading="lazy"
                                                sizes="(max-width: 768px) 100vw, 256px"
                                                quality={80}
                                            />
                                        </div>
                                    )}
                                    <div className="flex-1 flex flex-col">
                                        <CardContent className="flex-1 p-6">
                                            <div className="flex flex-col h-full">
                                                <div className="flex-1">
                                                    <Link
                                                        href={`/posts/${project.id}`}
                                                        className="text-xl font-semibold hover:text-primary transition-colors mb-2 block"
                                                    >
                                                        {project.title}
                                                    </Link>
                                                    <p className="text-muted-foreground line-clamp-2 mb-4">
                                                        {project.description}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {project.techStack?.slice(0, 5).map((tech, index) => (
                                                            <span
                                                                key={index}
                                                                className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded-md"
                                                            >
                                                                {tech}
                                                            </span>
                                                        ))}
                                                        {project.techStack && project.techStack.length > 5 && (
                                                            <span className="px-2 py-1 text-xs text-muted-foreground">
                                                                +{project.techStack.length - 5} more
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap gap-2 mb-4">
                                                        {project.githubUrl && (
                                                            <a
                                                                href={project.githubUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-xs text-primary hover:underline flex items-center gap-1"
                                                            >
                                                                <svg
                                                                    className="h-3 w-3"
                                                                    fill="currentColor"
                                                                    viewBox="0 0 24 24"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                                                        clipRule="evenodd"
                                                                    />
                                                                </svg>
                                                                GitHub
                                                            </a>
                                                        )}
                                                        {project.demoUrl && (
                                                            <a
                                                                href={project.demoUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-xs text-primary hover:underline flex items-center gap-1"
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
                                                                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                                                    />
                                                                </svg>
                                                                Demo
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between pt-4 border-t">
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <span>
                                                            Created {new Date(project.createdAt).toLocaleDateString()}
                                                        </span>
                                                        {project.updatedAt !== project.createdAt && (
                                                            <>
                                                                <span>•</span>
                                                                <span>
                                                                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                                                                </span>
                                                            </>
                                                        )}
                                                        {project._count && (
                                                            <>
                                                                <span>•</span>
                                                                <span>
                                                                    {project._count.comments} comment
                                                                    {project._count.comments !== 1 ? "s" : ""}
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    {project._count.bookmarks} bookmark
                                                                    {project._count.bookmarks !== 1 ? "s" : ""}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => router.push(`/projects/${project.id}`)}
                                                        >
                                                            View Details
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => router.push(`/projects/${project.id}/edit`)}
                                                        >
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => router.push(`/posts/${project.id}`)}
                                                        >
                                                            Public View
                                                        </Button>
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => handleDelete(project.id)}
                                                        >
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </div>
                                </div>
                            </Card>
                        ))}
                        {pagination && pagination.totalPages > 1 && (
                            <div className="flex items-center justify-between pt-6 border-t">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={currentPage === 1}
                                    onClick={() => handlePageChange(currentPage - 1)}
                                >
                                    Previous
                                </Button>
                                <span className="text-sm text-muted-foreground">
                                    Page {currentPage} of {pagination.totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pagination.hasNextPage === false}
                                    onClick={() => handlePageChange(currentPage + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

