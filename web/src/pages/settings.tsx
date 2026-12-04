import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const notifications = [
  {
    id: "product",
    title: "Product updates",
    description: "New features and improvements, about once a month.",
    defaultOn: true,
  },
  {
    id: "weekly",
    title: "Weekly usage digest",
    description: "A summary of workspace activity every Monday morning.",
    defaultOn: true,
  },
  {
    id: "security",
    title: "Security alerts",
    description: "Sign-ins from new devices and permission changes. Always recommended.",
    defaultOn: true,
  },
  {
    id: "marketing",
    title: "Tips and offers",
    description: "Occasional emails about best practices and promotions.",
    defaultOn: false,
  },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ] as const;

  return (
    <Tabs defaultValue="profile" className="space-y-4">
      <TabsList>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>How you appear to the rest of the workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid max-w-xl gap-5"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" defaultValue="Jordan Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="admin@example.com" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" defaultValue="Acme Inc." />
              </div>
              <div className="grid gap-2">
                <Label>Timezone</Label>
                <Select defaultValue="cairo">
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cairo">Africa/Cairo (GMT+2)</SelectItem>
                    <SelectItem value="berlin">Europe/Berlin (GMT+1)</SelectItem>
                    <SelectItem value="london">Europe/London (GMT+0)</SelectItem>
                    <SelectItem value="nyc">America/New_York (GMT-5)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Button type="submit">Save changes</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="appearance">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Choose how the dashboard looks on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid max-w-xl grid-cols-3 gap-3">
              {themeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-md border-2 p-4 text-sm font-medium transition-colors",
                    theme === option.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-accent"
                  )}
                >
                  <option.icon className="h-5 w-5" />
                  {option.label}
                </button>
              ))}
            </div>
            <Separator className="my-6" />
            <p className="text-sm text-muted-foreground">
              The primary color is a single solid blue used across charts, badges and interactive
              elements, in both light and dark mode.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notifications">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Decide which emails reach your inbox.</CardDescription>
          </CardHeader>
          <CardContent className="max-w-xl">
            <ul className="divide-y">
              {notifications.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <Switch defaultChecked={item.defaultOn} aria-label={item.title} />
                </li>
              ))}
            </ul>
            <Button className="mt-4">Save preferences</Button>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
