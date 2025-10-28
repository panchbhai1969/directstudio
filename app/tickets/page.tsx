'use client';

import SidebarNoEditor from '@/components/SidebarNoEditor';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useState, useEffect } from 'react';


interface Ticket {
    title: string;
    description: string;
    status: string;
    priority: string;
    type: string;
    assignee: string;
    movieID: string;
    mediaID: string;
}

const TicketsPage = () => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);


    const fetchTickets = async () => {
        try {
            const response = await fetch('/api/ticket-support/tickets', {
                method: 'GET',
            });
            if (!response.ok) {
                throw new Error('Failed to fetch tickets');
            }
            console.log(response)
            const data = await response.json();
            const fetchedData = await fetch(data.ticketUrl);
            if (fetchedData.ok) {
                const fetchedTickets = await fetchedData.json();
                if (fetchedTickets.tickets) {
                    setTickets(fetchedTickets.tickets);
                } else {
                    setTickets([]);
                }
            } else {
                setTickets([]);
            }
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleCreateTicket = async () => {
        const ticketToAdd = {
            title: 'New Ticket',
            description: 'Ticket description',
            status: 'open',
            priority: 'low',
            type: 'bug',
            assignee: 'John Doe',
            movieID: '123',
            mediaID: '123',
        }

        setTickets([...tickets, ticketToAdd]);

        try {
            const response = await fetch('/api/ticket-support/tickets', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify([...tickets, ticketToAdd]),
            });

            if (!response.ok) {
                throw new Error('Failed to create ticket');
            }

            fetchTickets

        } catch (error) {
            console.log(error)
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div className="w-full">
                <SidebarNoEditor />
                <main className="m-36 mt-16">
                    <h1 className="text-2xl font-bold mb-4">Tickets</h1>
                    <Button
                        onClick={handleCreateTicket}
                        className="px-4 py-2 rounded transition duration-300"
                    >
                        Create Ticket
                    </Button>
                    {/* <div className="flex items-center py-4">
                        <input
                            placeholder="Filter tickets..."
                            className="max-w-sm"
                        />
                        <div>
                            <Button variant="outline" className="ml-auto">
                                Columns
                            </Button>
                        </div>
                    </div> */}
                    <div className="rounded-md border mt-10">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Status</TableHead>
                                    {/* <TableHead>Priority</TableHead> */}
                                    <TableHead>Type</TableHead>
                                    {/* <TableHead>Assignee</TableHead> */}
                                    {/* <TableHead>Movie ID</TableHead> */}
                                    {/* <TableHead>Media ID</TableHead> */}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tickets.length ? (
                                    tickets.map((ticket: any, index: number) => (
                                        <TableRow key={index}>
                                            <TableCell>{ticket.title}</TableCell>
                                            <TableCell>{ticket.description}</TableCell>
                                            <TableCell>{ticket.status}</TableCell>
                                            {/* <TableCell>{ticket.priority}</TableCell> */}
                                            <TableCell>{ticket.type}</TableCell>
                                            {/* <TableCell>{ticket.assignee}</TableCell> */}
                                            {/* <TableCell>{ticket.movieID}</TableCell> */}
                                            {/* <TableCell>{ticket.mediaID}</TableCell> */}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={8} className="h-24 text-center">
                                            No results.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    {/* <div className="flex items-center justify-end space-x-2 py-4">
                        <div className="space-x-2">
                            <Button variant="outline" size="sm">
                                Previous
                            </Button>
                            <Button variant="outline" size="sm">
                                Next
                            </Button>
                        </div>
                    </div> */}
                </main>
            </div>
        </div>
    );
};

export default TicketsPage;
