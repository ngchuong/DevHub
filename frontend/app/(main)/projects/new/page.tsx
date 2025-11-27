"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { apiClient, type CreateProjectDto, type User } from "@/lib/api";

// Validation schema
const createProjectSchema = z.object({
    title: z
        .string()
        .min(1, "Project title is required")
        .min(3, "Title must be at least 3 characters")
        .max(100, "Title must not exceed 100 characters"),
    description: z
        .string()
        .min(1, "Description is required")
        .min(10, "Description must be at least 10 characters")
        .max(2000, "Description must not exceed 2000 characters"),
    thumbnailUrl: z
        .string()
        .optional()
        .refine(
            (val) => !val || val.trim() === "" || z.string().url().safeParse(val.trim()).success,
            "Thumbnail URL must be a valid URL"
        ),
    githubUrl: z
        .string()
        .optional()
        .refine(
            (val) => !val || val.trim() === "" || z.string().url().safeParse(val.trim()).success,
            "GitHub URL must be a valid URL"
        ),
    demoUrl: z
        .string()
        .optional()
        .refine(
            (val) => !val || val.trim() === "" || z.string().url().safeParse(val.trim()).success,
            "Demo URL must be a valid URL"
        ),
    techStack: z.array(z.string().min(1, "Tech stack item cannot be empty")).optional(),
});

type CreateProjectFormData = z.infer<typeof createProjectSchema>;

export default function NewProjectPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [techStackInput, setTechStackInput] = useState("");

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<CreateProjectFormData>({
        resolver: zodResolver(createProjectSchema),
        defaultValues: {
            title: "",
            description: "",
            thumbnailUrl: "",
            githubUrl: "",
            demoUrl: "",
            techStack: [],
        },
    });

    const techStack = watch("techStack") || [];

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
            setValue("techStack", newTechStack);
            setTechStackInput("");
        }
    };

    const handleRemoveTech = (tech: string) => {
        const newTechStack = techStack.filter((t) => t !== tech);
        setValue("techStack", newTechStack);
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddTech();
        }
    };

    const onSubmit = async (data: CreateProjectFormData) => {
        setError(null);
        setIsLoading(true);

        try {
            const projectData: CreateProjectDto = {
                ...data,
                thumbnailUrl: data.thumbnailUrl?.trim() || undefined,
                githubUrl: data.githubUrl?.trim() || undefined,
                demoUrl: data.demoUrl?.trim() || undefined,
                techStack: data.techStack && data.techStack.length > 0 ? data.techStack : undefined,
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

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            {/* Title */}
                            <FormField
                                label="Project Title"
                                required
                                error={errors.title?.message}
                            >
                                <Input
                                    {...register("title")}
                                    type="text"
                                    placeholder="E-Commerce Platform"
                                    disabled={isLoading}
                                />
                            </FormField>

                            {/* Description */}
                            <FormField
                                label="Description"
                                required
                                error={errors.description?.message}
                            >
                                <Textarea
                                    {...register("description")}
                                    placeholder="A modern e-commerce platform built with React, Node.js, and PostgreSQL..."
                                    disabled={isLoading}
                                    rows={6}
                                />
                            </FormField>

                            {/* Tech Stack */}
                            <FormField
                                label="Tech Stack"
                                error={errors.techStack?.message}
                            >
                                <div className="flex gap-2">
                                    <Input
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
                            </FormField>

                            {/* URLs */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField
                                    label="GitHub URL"
                                    error={errors.githubUrl?.message}
                                >
                                    <Input
                                        {...register("githubUrl")}
                                        type="url"
                                        placeholder="https://github.com/user/repo"
                                        disabled={isLoading}
                                    />
                                </FormField>
                                <FormField
                                    label="Demo URL"
                                    error={errors.demoUrl?.message}
                                >
                                    <Input
                                        {...register("demoUrl")}
                                        type="url"
                                        placeholder="https://demo.example.com"
                                        disabled={isLoading}
                                    />
                                </FormField>
                                <FormField
                                    label="Thumbnail URL"
                                    error={errors.thumbnailUrl?.message}
                                >
                                    <Input
                                        {...register("thumbnailUrl")}
                                        type="url"
                                        placeholder="https://images.unsplash.com/..."
                                        disabled={isLoading}
                                    />
                                </FormField>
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
                                    disabled={isLoading}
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

