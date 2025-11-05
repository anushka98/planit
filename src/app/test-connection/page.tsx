"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2, Database, RefreshCw } from "lucide-react";

interface TestResult {
  success: boolean;
  message?: string;
  error?: string;
  details?: string;
  hint?: string;
  connection?: {
    timestamp: string;
    postgresVersion: string;
  };
  tables?: string[];
  tableCount?: number;
}

export default function TestConnectionPage() {
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/test-db");
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: "Failed to reach test endpoint",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auto-test on page load
    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-green/10 via-background to-blush-pink/10 p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-serif font-bold text-foreground">
            Database Connection Test
          </h1>
          <p className="text-muted-foreground">
            Verify your Neon Postgres connection
          </p>
        </div>

        {/* Test Button */}
        <div className="flex justify-center">
          <Button
            onClick={testConnection}
            disabled={loading}
            size="lg"
            className="bg-sage-green hover:bg-sage-green/90"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-5 w-5" />
                Test Connection
              </>
            )}
          </Button>
        </div>

        {/* Results */}
        {result && (
          <Card className={`${result.success ? "border-green-500/50 bg-green-50/50 dark:bg-green-950/20" : "border-red-500/50 bg-red-50/50 dark:bg-red-950/20"}`}>
            <CardHeader>
              <div className="flex items-center gap-3">
                {result.success ? (
                  <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
                )}
                <div>
                  <CardTitle className={result.success ? "text-green-700 dark:text-green-300" : "text-red-700 dark:text-red-300"}>
                    {result.success ? "Connection Successful" : "Connection Failed"}
                  </CardTitle>
                  <CardDescription>
                    {result.message || result.error}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Connection Details */}
              {result.connection && (
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Connection Details
                  </h3>
                  <div className="bg-background/50 rounded-lg p-4 space-y-2 font-mono text-sm">
                    <div>
                      <span className="text-muted-foreground">Timestamp:</span>{" "}
                      <span className="text-foreground">
                        {new Date(result.connection.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">PostgreSQL Version:</span>{" "}
                      <span className="text-foreground text-xs">
                        {result.connection.postgresVersion}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tables Found */}
              {result.tables && result.tables.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold">
                    Tables Found ({result.tableCount})
                  </h3>
                  <div className="bg-background/50 rounded-lg p-4">
                    <div className="flex flex-wrap gap-2">
                      {result.tables.map((table) => (
                        <span
                          key={table}
                          className="px-3 py-1 bg-sage-green/20 text-sage-green dark:text-sage-green-light rounded-full text-sm font-medium"
                        >
                          {table}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Error Details */}
              {result.details && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-red-700 dark:text-red-300">
                    Error Details
                  </h3>
                  <div className="bg-background/50 rounded-lg p-4">
                    <code className="text-sm text-red-600 dark:text-red-400 break-all">
                      {result.details}
                    </code>
                  </div>
                </div>
              )}

              {/* Hint */}
              {result.hint && (
                <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    💡 <strong>Hint:</strong> {result.hint}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Setup Instructions</CardTitle>
            <CardDescription>
              Follow these steps if the connection test fails
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-green/20 text-sage-green flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Get Your Neon Connection String</h4>
                  <p className="text-sm text-muted-foreground">
                    From Neon Console or run: <code className="bg-muted px-2 py-1 rounded">vercel env pull .env.development.local</code>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-green/20 text-sage-green flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Create Environment File</h4>
                  <p className="text-sm text-muted-foreground">
                    Create <code className="bg-muted px-2 py-1 rounded">.env.development.local</code> with:
                  </p>
                  <code className="block mt-2 bg-muted p-3 rounded text-xs">
                    DATABASE_URL="postgresql://username:password@ep-xxx.neon.tech/neondb?sslmode=require"
                  </code>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-green/20 text-sage-green flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Create Database Tables</h4>
                  <p className="text-sm text-muted-foreground">
                    Run <code className="bg-muted px-2 py-1 rounded">database-schema.sql</code> in Neon SQL Editor
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sage-green/20 text-sage-green flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-medium">Restart Development Server</h4>
                  <p className="text-sm text-muted-foreground">
                    Run <code className="bg-muted px-2 py-1 rounded">npm run dev</code> and test again
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                📚 See <code className="bg-muted px-2 py-1 rounded">NEON_SETUP.md</code> for detailed instructions
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

