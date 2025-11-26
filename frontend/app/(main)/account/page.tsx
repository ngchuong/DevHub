"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiClient, type User } from "@/lib/api";

export default function AccountPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [profile, setProfile] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    avatarUrl: "",
    bio: "",
    location: "",
    githubUrl: "",
    linkedinUrl: "",
    websiteUrl: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const user = await apiClient.getMyProfile();
      setProfile(user);
      setFormData({
        username: user.username || "",
        email: user.email || "",
        avatarUrl: user.avatarUrl || "",
        bio: user.bio || "",
        location: user.location || "",
        githubUrl: user.githubUrl || "",
        linkedinUrl: user.linkedinUrl || "",
        websiteUrl: user.websiteUrl || "",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load profile";
      if (message.toLowerCase().includes("unauthorized")) {
        router.push("/login");
      } else {
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange =
    (field: keyof typeof formData) =>
      (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData((prev) => ({
          ...prev,
          [field]: event.target.value,
        }));
      };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!profile) {
      return;
    }

    setIsSaving(true);
    try {
      const updated = await apiClient.updateMyProfile(formData);
      setProfile(updated);
      toast({
        variant: "success",
        title: "Profile updated",
        description: "Your information has been saved successfully.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile";
      toast({
        variant: "failed",
        title: "Update failed",
        description: message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (!profile) {
      return;
    }
    setFormData({
      username: profile.username || "",
      email: profile.email || "",
      avatarUrl: profile.avatarUrl || "",
      bio: profile.bio || "",
      location: profile.location || "",
      githubUrl: profile.githubUrl || "",
      linkedinUrl: profile.linkedinUrl || "",
      websiteUrl: profile.websiteUrl || "",
    });
  };

  const joinedDate = useMemo(() => {
    if (!profile?.createdAt) {
      return "";
    }
    return new Date(profile.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [profile]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <p className="text-destructive mb-4">{error || "Unable to load account information."}</p>
        <Button onClick={() => router.push("/posts")}>Back to Posts</Button>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-5xl mx-auto px-6 md:px-8 lg:px-12 xl:px-16 py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Account</h1>
          <p className="text-muted-foreground">View and update your personal information.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <Card>
            <CardHeader>
              <CardTitle>Profile Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-32 h-32 rounded-lg border border-border bg-muted overflow-hidden flex items-center justify-center shadow-sm">
                  {profile.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatarUrl}
                      alt={profile.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-semibold text-muted-foreground">
                      {profile.username
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </span>
                  )}
                </div>
                <div className="text-center">
                  <p className="text-xl font-semibold">{profile.username}</p>
                  <p className="text-sm text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium">{profile.location || "Not set"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Member since</span>
                  <span className="font-medium">{joinedDate}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Links</p>
                <div className="space-y-2 text-sm">
                  <ProfileLink label="GitHub" value={profile.githubUrl} />
                  <ProfileLink label="LinkedIn" value={profile.linkedinUrl} />
                  <ProfileLink label="Website" value={profile.websiteUrl} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Edit Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    label="Username"
                    value={formData.username}
                    onChange={handleChange("username")}
                    placeholder="Your username"
                    required
                  />
                  <FormField
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange("email")}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <FormField
                  label="Avatar URL"
                  value={formData.avatarUrl}
                  onChange={handleChange("avatarUrl")}
                  placeholder="https://"
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    label="Location"
                    value={formData.location}
                    onChange={handleChange("location")}
                    placeholder="City, Country"
                  />
                  <FormField
                    label="Website"
                    value={formData.websiteUrl}
                    onChange={handleChange("websiteUrl")}
                    placeholder="https://your-portfolio.com"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    label="GitHub"
                    value={formData.githubUrl}
                    onChange={handleChange("githubUrl")}
                    placeholder="https://github.com/username"
                  />
                  <FormField
                    label="LinkedIn"
                    value={formData.linkedinUrl}
                    onChange={handleChange("linkedinUrl")}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={handleChange("bio")}
                    placeholder="Tell others a bit about yourself..."
                    rows={4}
                    className="resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 justify-end">
                  <Button type="button" variant="outline" onClick={handleReset} disabled={isSaving}>
                    Reset
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        required={required}
      />
    </div>
  );
}

function ProfileLink({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return (
      <div className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="font-medium">Not linked</span>
      </div>
    );
  }

  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <a
        href={value}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline font-medium truncate max-w-[60%] text-right"
      >
        {value.replace(/^https?:\/\//, "")}
      </a>
    </div>
  );
}


