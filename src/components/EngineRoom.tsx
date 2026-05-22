'use client';
import React, { useState, useEffect } from 'react';
import { FaServer, FaDatabase, FaNetworkWired } from 'react-icons/fa';
import { SiDocker, SiPostgresql } from 'react-icons/si';

export default function EngineRoom() {
  const [metrics, setMetrics] = useState({
    cpu: 24,
    memory: 45,
    network: 1.2,
    dbConns: 14
  });

  const [containers, setContainers] = useState([
    { id: 'usr_api_prd', name: 'User API', cpu: 12, memory: 512, limit: 1024 },
    { id: 'auth_svc_prd', name: 'Auth Service', cpu: 5, memory: 256, limit: 512 },
    { id: 'web_frontend', name: 'Next.js App', cpu: 45, memory: 1200, limit: 2048 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate global metrics variation
      setMetrics(prev => ({
        cpu: Math.max(5, Math.min(95, prev.cpu + (Math.random() * 10 - 5))),
        memory: Math.max(20, Math.min(85, prev.memory + (Math.random() * 4 - 2))),
        network: Math.max(0.1, Math.min(10, prev.network + (Math.random() * 1 - 0.5))),
        dbConns: Math.max(5, Math.min(100, Math.floor(prev.dbConns + (Math.random() * 6 - 3))))
      }));

      // Simulate container variations
      setContainers(prev => prev.map(c => ({
        ...c,
        cpu: Math.max(1, Math.min(100, c.cpu + (Math.random() * 15 - 7))),
        memory: Math.max(100, Math.min(c.limit, c.memory + (Math.random() * 50 - 25)))
      })));

    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-6 tracking-tight">
          Live Engine Room
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Built for absolute resource optimization and strict isolation. Monitor your multi-tenant fleet with real-time telemetry down to the container level.
        </p>
      </div>

      {/* Dashboard Mockup */}
      <div className="rounded-3xl border border-white/10 shadow-[0_0_60px_rgba(0,0,0,0.8)] overflow-hidden backdrop-blur-xl">

        {/* Top Window Bar */}
        <div className="flex items-center px-4 py-3 bg-gray-900 border-b border-gray-800">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <div className="ml-4 text-xs font-mono text-gray-500 flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></span>
            NODE_01_US_EAST (Connected)
          </div>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Global Metrics Column */}
          <div className="flex flex-col gap-6">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <FaServer className="text-blue-500" /> Node Telemetry
            </h3>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5"><FaServer size={48} /></div>
              <div className="flex justify-between items-end mb-2 relative z-10">
                <span className="text-gray-400 text-sm">Global CPU</span>
                <span className="text-white font-mono text-xl">{metrics.cpu.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden relative z-10">
                <div
                  className="h-full bg-blue-500 transition-all duration-1000 ease-in-out relative shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                  style={{ width: `${metrics.cpu}%` }}
                >
                  <div className="absolute inset-0 bg-linear-to-r from-transparent to-white/30 animate-pulse" />
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden">
              <div className="flex justify-between items-end mb-2 relative z-10">
                <span className="text-gray-400 text-sm">System Memory</span>
                <span className="text-white font-mono text-xl">{metrics.memory.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-800 overflow-hidden relative z-10">
                <div
                  className="h-full bg-purple-500 transition-all duration-1000 ease-in-out relative shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                  style={{ width: `${metrics.memory}%` }}
                >
                  <div className="absolute inset-0 bg-linear-to-r from-transparent to-white/30 animate-pulse" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between hover:bg-white/10 transition-colors">
                <FaNetworkWired className="text-gray-500 mb-2" />
                <span className="text-white font-mono text-lg">{metrics.network.toFixed(2)} GB/s</span>
                <span className="text-xs text-gray-500">Ingress/Egress</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between hover:bg-white/10 transition-colors">
                <SiPostgresql className="text-blue-400 mb-2" />
                <span className="text-white font-mono text-lg">{metrics.dbConns}</span>
                <span className="text-xs text-gray-500">Active Conns</span>
              </div>
            </div>
          </div>

          {/* Docker Containers Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                <SiDocker className="text-blue-400" /> Isolated Containers
              </h3>
              <span className="px-3 py-1 text-xs rounded-md bg-green-500/20 text-green-400 border border-green-500/30 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> 3 Running
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {containers.map((container, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 hover:bg-gray-800/50 transition-all">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                        <SiDocker className="text-blue-400" size={20} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{container.name}</div>
                        <div className="text-xs text-gray-500 font-mono">{container.id}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-xs text-gray-500 uppercase font-semibold">CPU</div>
                        <div className="text-sm font-mono text-white">{container.cpu.toFixed(1)}%</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500 uppercase font-semibold">Memory</div>
                        <div className="text-sm font-mono text-white">{container.memory.toFixed(0)} <span className="text-gray-600 text-xs">/ {container.limit} MB</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Micro Progress Bars */}
                  <div className="flex gap-6 mt-2">
                    <div className="flex-1">
                      <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-1000 ease-in-out ${container.cpu > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : container.cpu > 50 ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]'}`}
                          style={{ width: `${container.cpu}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
                        <div
                          className={`h-full bg-purple-500 transition-all duration-1000 ease-in-out shadow-[0_0_10px_rgba(168,85,247,0.5)]`}
                          style={{ width: `${(container.memory / container.limit) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Postgres Connections Visualization */}
            <div className="mt-2 p-5 rounded-2xl bg-gray-900 border border-gray-800 relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors" />
              <div className="relative flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/30">
                    <FaDatabase className="text-blue-400" size={24} />
                  </div>
                  <div>
                    <div className="text-white font-medium">PostgreSQL Cluster</div>
                    <div className="text-xs text-gray-400">Connection Pooling Active</div>
                  </div>
                </div>

                <div className="flex gap-1.5 hidden md:flex">
                  {[...Array(24)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-10 rounded-sm transition-all duration-500
                        ${i < (metrics.dbConns / 4.16) ? 'bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] scale-y-100' : 'bg-gray-800 scale-y-50'}
                      `}
                    />
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
