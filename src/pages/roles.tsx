import { useQuery } from "@tanstack/react-query";
import { Check, Pencil, ShieldCheck, Users, X } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";

const roleMeta = [
  {
    name: "Admin",
    icon: ShieldCheck,
    description: "Full access to every area, including billing, integrations and audit logs.",
  },
  {
    name: "Editor",
    icon: Pencil,
    description: "Can create, edit and publish content. Cannot manage members or billing.",
  },
  {
    name: "Viewer",
    icon: Users,
    description: "Read-only access to dashboards and reports.",
  },
];

function PermissionMark({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <Check className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
  ) : (
    <X className="mx-auto h-4 w-4 text-muted-foreground/40" />
  );
}

export default function RolesPage() {
  const users = useQuery({ queryKey: ["users"], queryFn: api.getUsers });
  const permissions = useQuery({ queryKey: ["rolePermissions"], queryFn: api.getRolePermissions });

  const counts = useMemo(() => {
    const result: Record<string, number> = { Admin: 0, Editor: 0, Viewer: 0 };
    users.data?.forEach((u) => {
      result[u.role] = (result[u.role] ?? 0) + 1;
    });
    return result;
  }, [users.data]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {roleMeta.map((role) => (
          <Card key={role.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <role.icon className="h-4 w-4 text-primary" />
                {role.name}
              </CardTitle>
              {users.isLoading ? (
                <Skeleton className="h-5 w-16" />
              ) : (
                <Badge variant="secondary">{counts[role.name] ?? 0} members</Badge>
              )}
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{role.description}</p>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="mt-4">
                    Edit role
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit {role.name} role</DialogTitle>
                    <DialogDescription>
                      Changes here are illustrative only in this sample project. No data is
                      persisted.
                    </DialogDescription>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground">
                    In a production build this dialog would toggle the capabilities listed in the
                    permissions matrix below and save them to the workspace API.
                  </p>
                  <DialogFooter>
                    <Button>Save changes</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Permissions matrix</CardTitle>
          <CardDescription>What each role can do in this workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Capability</TableHead>
                  <TableHead className="w-24 text-center">Admin</TableHead>
                  <TableHead className="w-24 text-center">Editor</TableHead>
                  <TableHead className="w-24 text-center">Viewer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.isLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={4}>
                          <Skeleton className="h-8 w-full" />
                        </TableCell>
                      </TableRow>
                    ))
                  : permissions.data!.map((perm) => (
                      <TableRow key={perm.capability}>
                        <TableCell className="font-medium">{perm.capability}</TableCell>
                        <TableCell>
                          <PermissionMark allowed={perm.admin} />
                        </TableCell>
                        <TableCell>
                          <PermissionMark allowed={perm.editor} />
                        </TableCell>
                        <TableCell>
                          <PermissionMark allowed={perm.viewer} />
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
