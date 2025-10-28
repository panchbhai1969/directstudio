"use client";

import { useEffect, useState } from 'react';
import SidebarNoEditor from '@/components/SidebarNoEditor';
import { Table, TableHead, TableRow, TableCell, TableBody, TableFooter, TableCaption, TableHeader } from '@/components/ui/table';

interface CreditLog {
    date: string;
    amount: number;
    reason: string;
    orderId: string;
    type: string;

}

const CreditLogsPage: React.FC = () => {
    const [creditLogs, setCreditLogs] = useState<CreditLog[]>([]);
    const [currentPage, setCurrentPage] = useState(0);
    const logsPerPage = 10;

    useEffect(() => {
        const fetchCreditLogs = async () => {
            try {
                const response = await fetch('/api/credits/fetch');
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const data = await response.json();
                console.log(data)
                setCreditLogs(data.credits.reverse());
            } catch (error) {
                console.error('Error fetching credit logs:', error);
            }
        };

        fetchCreditLogs();
    }, []);

    return (
        <div className="container mx-auto p-4">
            <SidebarNoEditor />
            <h1 className="text-2xl font-bold mb-4">Credit Logs </h1>
            <h3 className="text-lg font-bold mb-4">Balance: {creditLogs.reduce((total, log) => {
                return log.type === 'credit' ? total + log.amount : total - log.amount;
            }, 0).toFixed(3)}</h3>
            <Table>
                <TableCaption>A list of your recent credit logs.</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Order ID</TableHead>
                        <TableHead className="w-[100px]">Type</TableHead>
                        <TableHead className="w-[100px]">Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {creditLogs.length > 0 ? (
                        creditLogs
                            .slice(currentPage * logsPerPage, (currentPage + 1) * logsPerPage)
                            // .reverse()
                            .map((log, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{log.orderId ? log.orderId.slice(-6) : ""}</TableCell>
                                    <TableCell>{log.type}</TableCell>
                                    <TableCell className="font-medium">{new Date(log.date).toLocaleString()}</TableCell>
                                    <TableCell>{log.reason}</TableCell>
                                    <TableCell className={log.type === 'credit' ? 'text-green-500' : 'text-red-500'}> {log.type === 'credit' ? '+' : '-'} {log.amount.toFixed(3)}</TableCell>
                                </TableRow>
                            ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center">
                                No credit logs available.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
                <TableFooter>
                    {/* <TableRow>
                        <TableCell colSpan={4}>Total</TableCell>
                        <TableCell className="font-bold">
                            {creditLogs.reduce((total, log) => {
                                return log.type === 'credit' ? total + log.amount : total - log.amount;
                            }, 0).toFixed(3)}
                        </TableCell>
                    </TableRow> */}
                    <TableRow>
                        <TableCell colSpan={5} className="text-center">
                            <button onClick={() => setCurrentPage(currentPage - 1)} disabled={currentPage === 0}>
                                Previous
                            </button>
                            <span className="mx-2">Page {currentPage + 1} of {Math.ceil(creditLogs.length / logsPerPage)}</span>
                            <button onClick={() => setCurrentPage(currentPage + 1)} disabled={(currentPage + 1) * logsPerPage >= creditLogs.length}>
                                Next
                            </button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </div>
    );
};

export default CreditLogsPage;
