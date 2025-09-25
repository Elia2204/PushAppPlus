import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ResponseButtons from "@/components/response-buttons";
import Feed from "@/components/feed";
import Leaderboard from "@/components/leaderboard";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <header className="text-center mb-8 md:mb-12">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-primary font-headline uppercase">
              PushApp
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              La tua sfida quotidiana.
            </p>
          </header>

          <div className="max-w-5xl mx-auto">
            <ResponseButtons />

            <Tabs defaultValue="feed" className="w-full mt-8 md:mt-12">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="feed">Feed</TabsTrigger>
                <TabsTrigger value="leaderboard">Classifica</TabsTrigger>
              </TabsList>
              <TabsContent value="feed">
                <Feed />
              </TabsContent>
              <TabsContent value="leaderboard">
                <Leaderboard />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} PushApp. All rights reserved.
      </footer>
    </div>
  );
}
