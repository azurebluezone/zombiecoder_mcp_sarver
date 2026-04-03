import { NextRequest, NextResponse } from 'next/server';

const UAS_API_URL = process.env.UAS_API_URL || 'http://localhost:8000';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const endpoint = searchParams.get('endpoint') || '/vector/stats';
    
    const url = new URL(endpoint, UAS_API_URL);
    searchParams.forEach((value, key) => {
      if (key !== 'endpoint') {
        url.searchParams.set(key, value);
      }
    });

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Vector proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to proxy vector request', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const endpoint = searchParams.get('endpoint') || '/vector/index';
    const body = await request.json();

    const url = new URL(endpoint, UAS_API_URL);
    searchParams.delete('endpoint');

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Vector proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to proxy vector request', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const endpoint = searchParams.get('endpoint') || '/vector/documents';

    const url = new URL(endpoint, UAS_API_URL);
    searchParams.delete('endpoint');

    const response = await fetch(url.toString(), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Vector proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to proxy vector request', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
